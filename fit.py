# 用周期径向基函数拟合各犬只躯干半径，留出点仅评估插值。
import numpy as np,json
from pathlib import Path
p=Path('assets')
raw=np.array(json.loads((p/'r.json').read_text()))/10000
rng=np.random.default_rng(28)
u,a=np.mgrid[0:81,0:128]
u=u.ravel()/80
a=a.ravel()*2*np.pi/128
U,A=np.mgrid[0:18,0:26]
X=np.exp(-.5*((u[:,None]-U.ravel()/17)*18)**2-16*(1-np.cos(a[:,None]-A.ravel()*np.pi/13)))
X/=X.sum(axis=1,keepdims=True)
hold=rng.random(len(u))<.20
weights=[]
for i,b in enumerate(raw):
    y=b.ravel()
    # 避开腋下与后腿，犬腿不会成为衣面的一部分。
    angle=np.minimum(a,2*np.pi-a)
    ok=(u<=.95)&~((u>.14)&(u<.46)&(angle>2.15))&~((u>.8)&(angle>2.30))
    t=(~hold)&ok
    B=X[t]
    w=np.linalg.solve(B.T@B+.035*np.eye(X.shape[1]),B.T@(y[t]-.30))
    val=hold&ok
    err=abs(.30+X[val]@w-y[val])
    print(i,'训练',t.sum(),'留出',val.sum(),'验证平均半径相对误差',round(100*(err/y[val]).mean(),3),'%')
    weights.append(w.round(7).tolist())
    raw[i]=np.maximum(np.minimum(.30+X@w,y+.012),y-.008).reshape((81,128))
(p/'weights.json').write_text(json.dumps(weights))
(p/'fitted.json').write_text(json.dumps((raw*10000).round().astype(int).tolist(),separators=(',',':')))
