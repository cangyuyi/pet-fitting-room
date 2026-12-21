import Foundation
import Vision
import AppKit
import CoreImage

// 输入为网页缩小并纠正方向后的单帧，不写入文件。
let context = CIContext()
func respond(_ obj: [String: Any]) {
    let data = try! JSONSerialization.data(withJSONObject: obj)
    print(String(data: data, encoding: .utf8)!)
    fflush(stdout)
}
func makeMask(_ cg: CGImage, _ handler: VNImageRequestHandler) throws -> [String: Any] {
    let animals = VNRecognizeAnimalsRequest()
    let humans = VNDetectHumanRectanglesRequest()
    let faces = VNDetectFaceRectanglesRequest()
    let segments = VNGenerateForegroundInstanceMaskRequest()
    try handler.perform([animals, humans, faces])
    let pets = (animals.results ?? []).filter { ($0.labels.first?.confidence ?? 0) > 0.46 }
    let seenHuman = !(humans.results ?? []).isEmpty || !(faces.results ?? []).isEmpty
    guard pets.count == 1, let pet = pets.first else {
        return ["ok":false,"human":seenHuman,"why":pets.count > 1 ? "请让镜头只对准一只宠物。" : "请让猫狗身体完整入镜。"]
    }
    let box = pet.boundingBox
    guard box.width * box.height > 0.038 else {
        return ["ok":false, "human":seenHuman,"why":"宠物在画面里太小，请靠近一点。"]
    }
    let poses = VNDetectAnimalBodyPoseRequest()
    try handler.perform([segments, poses])
    guard let obs=segments.results?.first else {return ["ok":false, "why":"未找到清晰的前景。"]}
    let indices=obs.instanceMask
    let w=CVPixelBufferGetWidth(indices), h=CVPixelBufferGetHeight(indices)
    let len=CVPixelBufferGetBytesPerRow(indices)
    CVPixelBufferLockBaseAddress(indices,.readOnly)
    guard let samples=CVPixelBufferGetBaseAddress(indices)?.assumingMemoryBound(to: UInt8.self) else {
        CVPixelBufferUnlockBaseAddress(indices,.readOnly)
        return ["ok":false,"why":"前景读取失败。"]
    }
    var hits:[Int:Int]=[:], areas:[Int:Int]=[:], joints:[Int:Int]=[:]
    func idAt(_ x:Int, _ y:Int)->Int{Int(samples[len*y+x])}
    let sx=Int(box.minX * Double(w)), sy=Int((1-box.maxY)*Double(h))
    let ex=Int(box.maxX * Double(w)), ey=Int((1-box.minY)*Double(h))
    for y in 0..<h {
        for x in 0..<w {
            let id=idAt(x,y)
            if id==0{continue}
            areas[id,default:0]+=1
            if x>=sx && x<ex && y>=sy && y<ey {hits[id,default:0]+=1}
        }
    }
    if let pose=poses.results?.first {
        for name in pose.availableJointNames {
            if let pt=try? pose.recognizedPoint(name),pt.confidence>0.31 {
                let x=max(0,min(w-1,Int(pt.location.x*Double(w)))),y=max(0,min(h-1,Int((1-pt.location.y)*Double(h))))
                let id=idAt(x,y)
                if id>0 {joints[id,default:0]+=1}
            }
        }
    }
    CVPixelBufferUnlockBaseAddress(indices,.readOnly)
    var best=0.0, selected=0
    for id in obs.allInstances{
        let count=Double(hits[id] ?? 0),area=Double(areas[id] ?? 0)
        let score=count/(area+Double((ex-sx)*(ey-sy))-count+1) + 0.025*Double(joints[id] ?? 0)
        if score>best{best=score;selected=id}
    }
    guard selected>0, best>0.18 else{return ["ok":false,"why":"宠物轮廓不清楚，等待重新识别。"]}
    guard Double(hits[selected] ?? 0) / Double(max(1,areas[selected] ?? 1)) > (seenHuman ? 0.84 : 0.65) else{
        return ["ok":false,"why":"宠物和其他物体相互遮挡，请分开一些。"]
    }
    let pix = try obs.generateScaledMaskForImage(forInstances: IndexSet(integer:selected), from:handler)
    let mask = CIImage(cvPixelBuffer: pix)
    let fmt = CIFormat.L8
    var mono=[UInt8](repeating:0,count:cg.width*cg.height)
    context.render(mask,toBitmap:&mono,rowBytes:cg.width,bounds:mask.extent,format:fmt,colorSpace:CGColorSpaceCreateDeviceGray())
    if seenHuman{
        let req=VNGeneratePersonSegmentationRequest()
        req.qualityLevel = .balanced
        req.outputPixelFormat=kCVPixelFormatType_OneComponent8
        try handler.perform([req])
        guard let result=req.results?.first else{return ["ok":false,"why":"有人入镜，暂时不能分离宠物。"]}
        let person=CIImage(cvPixelBuffer:result.pixelBuffer)
        let scaled=person.transformed(by:CGAffineTransform(scaleX:CGFloat(cg.width)/person.extent.width,y:CGFloat(cg.height)/person.extent.height))
        var hold=[UInt8](repeating:0,count:mono.count)
        context.render(scaled,toBitmap:&hold,rowBytes:cg.width,bounds:mask.extent,format:fmt,colorSpace:CGColorSpaceCreateDeviceGray())
        for i in 0..<mono.count where hold[i]>60{mono[i]=0}
    }
    var count=0
    for i in 0..<mono.count{
        if mono[i]>145{count+=1;mono[i]=255}else{mono[i]=0}
    }
    let ratio=Double(count)/Double(mono.count)
    if ratio<0.022 || ratio>0.92{return ["ok":false,"why":"请调整距离，确保宠物轮廓完整。"]}
    return ["ok":true,"w":cg.width,"h":cg.height,"share":ratio,"human":seenHuman,"bytes":Data(mono).base64EncodedString()]
}

func handPose(_ handler: VNImageRequestHandler, _ aspect:Double) throws -> [String:Any] {
    let request = VNDetectHumanHandPoseRequest()
    request.maximumHandCount = 1
    try handler.perform([request])
    guard let first=request.results?.first else { return ["kind":"none"] }
    let j = try first.recognizedPoints(.all)
    typealias P = CGPoint
    typealias Name = VNHumanHandPoseObservation.JointName
    func at(_ name:Name) -> P? {
        guard let p=j[name],p.confidence>0.32 else {return nil}
        return P(x:p.location.x*aspect,y:p.location.y)
    }
    func dist(_ a:P,_ b:P) -> Double { hypot(a.x-b.x,a.y-b.y) }
    guard let base=at(.wrist),let middle=at(.middleMCP),let index=at(.indexTip),let thumb=at(.thumbTip) else {
        return ["kind":"none"]
    }
    let scale=dist(middle,base)
    guard scale>0.048 else{return ["kind":"none"]}
    func up(_ tip:Name,_ joint:Name)->Bool{
        guard let a=at(tip),let b=at(joint) else{return false}
        return dist(a,base)>dist(b,base)+scale*0.24
    }
    let count=[up(.middleTip,.middlePIP),up(.ringTip,.ringPIP),up(.littleTip,.littlePIP)].filter{$0}.count
    let kind:String
    if dist(index,thumb)<scale*0.36 && count>=2 {kind="ok"}
    else if count>=2 && up(.indexTip,.indexPIP) {kind="open"}
    else if count==0 && !up(.indexTip,.indexPIP) && thumb.y>index.y+scale*0.47 && thumb.y>middle.y+scale*0.42 {kind="thumb"}
    else {kind="none"}
    return ["kind":kind,"x":middle.x/aspect,"y":1-middle.y]
}

while let line = readLine() {
    autoreleasepool {
        do {
            guard let space = line.firstIndex(of: " "),
                  let data = Data(base64Encoded: String(line[line.index(after: space)...])),
                  let source = CGImageSourceCreateWithData(data as CFData, nil),
                  let image = CGImageSourceCreateImageAtIndex(source, 0, nil),
                  image.width <= 1600, image.height <= 1600 else {
                respond(["error": "图片读取失败"]); return
            }
            let handler = VNImageRequestHandler(cgImage: image)
            if line.hasPrefix("hand ") {respond(try handPose(handler,Double(image.width)/Double(image.height)));return}
            if line.hasPrefix("matte ") {
                respond(try makeMask(image, handler)); return
            }
            if line.hasPrefix("cut ") {
                let request = VNGenerateForegroundInstanceMaskRequest()
                try handler.perform([request])
                guard let mask = request.results?.first, mask.allInstances.count == 1 else {
                    respond(["error":"请使用单件、背景干净的平铺图"]); return
                }
                let pixels = try mask.generateMaskedImage(ofInstances: mask.allInstances, from: handler, croppedToInstancesExtent: true)
                let ci = CIImage(cvPixelBuffer: pixels)
                guard let cg = context.createCGImage(ci, from: ci.extent),
                      let png = NSBitmapImageRep(cgImage: cg).representation(using: .png, properties: [:]) else {
                    respond(["error":"抠图失败，请使用透明底图片"]); return
                }
                respond(["png":png.base64EncodedString()]); return
            }
            let request = VNDetectAnimalBodyPoseRequest()
            try handler.perform([request])
            guard let results = request.results, results.count == 1, let animal = results.first else {
                respond(["error":"画面中请只保留一只猫或狗，露出颈部和尾根"]); return
            }
            let n = try animal.recognizedPoint(.neck)
            let t = try animal.recognizedPoint(.tailBottom)
            let score = min(n.confidence, t.confidence)
            guard score >= 0.20 else { respond(["error":"身体关键点不清楚，请换个角度"]); return }
            var landmarks = [String:[Double]]()
            for j in animal.availableJointNames {
                if let p = try? animal.recognizedPoint(j), p.confidence > 0.2 {
                    landmarks[String(describing:j.rawValue)] = [p.location.x,1-p.location.y,Double(p.confidence)]
                }
            }
            respond(["landmarks":landmarks,"points":[n.location.x, 1-n.location.y, t.location.x, 1-t.location.y], "confidence":score])
        } catch {
            respond(["error":"本机识别未成功，仍可手动定位"])
        }
    }
}
