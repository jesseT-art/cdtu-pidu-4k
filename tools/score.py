"""A short original instrumental score. Each camera has two bars of four beats."""
from pathlib import Path
import sys,wave,math
import numpy as np
from functools import lru_cache
root=Path(__file__).resolve().parents[1]/'build'/'film'
S=48000
N=144*S
mix=np.zeros((2,N),dtype='f')
R=np.random.default_rng(20261219)
def add(t,y,level,pan):
 start=int(t*S)
 if start<0 or start>=N:return
 a=min(N-start,len(y))
 angle=np.pi*(1+pan)*.25
 mix[:,start:start+a]+=level*np.array([[math.cos(angle)],[math.sin(angle)]])*y[:a]
# Degree notation in D, with negative values in the lower octave.
def midi(n):return 62+12*(n//7)+[0,2,4,5,7,9,11][n%7]
def freq(n):return 440*2**((midi(n)-69)/12)
@lru_cache(90)
def felt(n):
 f=freq(n); t=np.arange(int(S*5.8),dtype='f')/S
 amp=np.zeros(len(t),'f')
 bias=.000157*(f/220)**.137
 for i,gain in enumerate([1,.40,.19,.072,.04,.017,.012],1):
  wave=f*i*2*np.pi*np.sqrt(1+bias*(i*i-1))*t
  envelope=np.exp(-(1.14+.47*(i-1))*t*(f/330)**.21)
  amp+=gain*(np.sin(wave)+.4*np.sin(wave*1.00097)+.25*np.sin(wave*.99932))*envelope
 attack=1-np.exp(-t*212)
 return amp*attack*np.clip((5.8-t)*4,0,1)
def keys(t,n,power=.1,pan=0,hold=3.1):
 a=felt(n)
 m=min(len(a),round((hold+1.16)*S));amp=a[:m].copy()
 v=round(hold*S)
 if v<m:amp[v:]*=np.exp(-np.arange(m-v)/S*5.7)
 offset=R.uniform(-.007,.007)
 add(t+offset,amp,power,pan)
 add(t+.018+offset,amp,power*.144,-pan)
def cloud(t,n,power,pan):
 u=np.arange(S*5,dtype='f')/S
 a=np.zeros(len(u),'f');f=freq(n)
 for d in [-1,.13,.85]:
  x=2*np.pi*(f+d*f*.0016)*u+.25*np.sin(u*3.1+d)+R.random()*2*np.pi
  a+=.5*np.sin(x)+.115*np.sin(x*2.)+.045*np.sin(x*3.)
 a*=np.sin(np.minimum(1,u/1.62)*(np.pi/2))**2*np.sin(np.minimum(1,(5-u)/2.48)*np.pi/2)**2
 add(t,a,power,pan)
def motif(t,notes):
 for beat,pitch,hold,amp in notes:keys(t+beat*.75,pitch,amp*.106,-.04+.31*(pitch-6)/6,.75*hold+.08)
# bass, fifth, third and colour tones
chords={
 'D':[-14,-10,-7,-5,-3,1], 'Dm':[-12,-10,-7,-5,-3,1], 'A':[-17,-10,-6,-3,-1,1],
 'B':[-16,-12,-9,-7,-5,-3], 'G':[-18,-11,-7,-4,-2,0], 'E':[-13,-9,-6,-4,-2,1],
 'F':[-12,-8,-5,-3,-1,2], 'S':[-17,-10,-6,-3,0,1], 'D5':[-17,-10,-7,-5,-3,1]
}
seq='D Dm G S B A G Dm E S D F G A B Dm E G D5 A G Dm E S B F G A Dm G B A G S D D'.split()
seq[24:24]='G Dm E A B D G S E F G A'.split()
assert len(seq)==48
for j,k in enumerate(seq):
 c=chords[k];t=3*j+.043
 strength=(.62 if j<2 else .84 if j<10 else .98 if j<38 else .81 if j<44 else .65)
 if j==47:
  cloud(t-.6,c[2],.025,.22);continue
 cloud(t-.034,c[0],.049*strength,-.08)
 cloud(t+.092,c[3],.025*strength,.57)
 cloud(t+.126,c[4],.018*strength,-.55)
 keys(t,c[0],.084*strength,-.165,2.86)
 if j==46:
  for i in range(1,6):keys(t+i*.061,c[i],.039,.15*(i-2),4.72)
  keys(t+.61,7,.078,.12,4.49);continue
 beats=[(0,2),(.625,3),(1.47,4),(2.46,2),(3,5)] if j%4==1 else [(0,1),(.5,2),(1,4),(1.52,3),(2.5,2),(3,4),(3.53,3)] if j%2==0 else [(0,2),(.49,3),(1.52,4),(2.49,2),(3,4)]
 if j in [0,1,3,15,30,31,43,44,45]: beats=beats[0:3]
 for q,(beat,index) in enumerate(beats):
  keys(t+.75*beat+.014,c[index],(.044 if q%2==0 else .032)*strength*(.94+R.random()*.14),.28-math.sin(q*.96)*.48,1.47)
# Twenty-four short overlapping phrases joined by a descending bell figure.
melody=[
 [(1.5,4,2,.82),(4,7,1.5,1),(6,8,1,.67)],
 [(0,9,2.49,1.08),(3,7,1,.76),(4.5,5,.9,.74),(5.5,4,1,.65),(6.5,1,1.2,.58)],
 [(0,2,2.5,.88),(3.5,4,.5,.59),(4,5,1.5,.78),(6,4,1.5,.69)],
 [(0,7,2.6,.91),(3,5,1,.64),(4,4,2.5,.74),(7,2,.74,.53)],
 [(0,1,2.5,.84),(3,2,1,.62),(4,4,3.25,.92)],
 [(0,2,1.5,.84),(1.5,4,.5,.54),(2,7,2.3,1),(4.5,8,1,.71),(5.5,9,1.6,.79)],
 [(0,10,1.52,.85),(2,9,1,.69),(3,7,2.5,.88),(6,8,1.6,.8)],
 [(0,9,2.61,1.03),(3,8,.73,.63),(4,7,2,.91),(6.5,4,1,.63)],
 [(0,5,1.5,.95),(1.56,7,1,.6),(3,5,.59,.68),(4,4,1.5,.86),(6,2,1.5,.7)],
 [(0,1,2.44,.85),(3,2,.75,.61),(4,4,2.5,.86),(7,1,.6,.43)],
 [(0,0,2,.81),(2,4,.7,.6),(3,5,1.4,.75),(4.5,7,2,.91),(7,8,.56,.64)],
 [(0,5,1.5,.84),(2,4,.8,.61),(3,2,.9,.62),(4,1,2.44,.76),(7.5,4,.5,.54)],
 [(0,5,2.8,.88),(3,7,1,.81),(4,9,2,.91),(6.52,8,1,.64)],
 [(0,7,2.5,.96),(3,5,1,.67),(4,4,2,.8),(6,1,1.8,.59)],
 [(0,2,1.5,.78),(2,4,.9,.67),(3,7,2.9,.91),(6,5,1.5,.6)],
 [(0,4,2,.76),(2,2,1.5,.65),(4,1,2.4,.73),(6.5,4,1.5,.61)],
 [(0,5,2.8,.84),(3,4,1.5,.73),(5,1,2,.59)],
 []
]
melody[12:12]=[
 [(0,4,2.3,.78),(3,5,1.4,.65),(5,7,1.35,.71),(6.8,9,.9,.47)],
 [(0,5,1.35,.87),(1.54,4,.74,.53),(3.05,2,1.6,.73),(5,1,1.4,.6)],
 [(0,1,1.5,.73),(2.05,4,1.73,.82),(4,7,2.1,.94),(6.5,9,.89,.64)],
 [(0,8,1.49,.92),(1.97,7,1,.62),(3.44,5,1.75,.88),(6.27,2,1.3,.76)],
 [(0,4,2.3,.83),(3.01,8,1.42,.68),(4.98,7,1.9,.84)],
 [(0,5,1.43,.8),(1.56,4,1.18,.54),(3,2,1.08,.72),(4.57,1,1.29,.79),(6.03,2,1.2,.55)]
]
assert len(melody)==24
for j,notes in enumerate(melody):motif(j*6+.051,notes)
# A sparse, decorrelated tail. The early reflections are kept out of the low end.
dry=mix.copy()
for dt,g in [(.048,.088),(.074,.067),(.119,.056),(.173,.045),(.247,.042),(.375,.052),(.5625,.036),(.749,.032)]:
 d=round(dt*S)
 mix[:,d:]+=g*dry[::-1,:-d]
for k in range(2):
 for lag in ([(.0337,.68),(.0567,.73),(.0619,.7),(.0817,.68)] if k==0 else [(.0379,.7),(.0517,.69),(.0697,.74),(.0853,.68)]):
  dt,g=lag;v=round(dt*S);out=np.zeros_like(dry[k])
  a=(dry[k]+.65*dry[1-k])*.041
  for i in range(v,N,v):
   m=min(v,N-i)
   out[i:i+m]=a[i-v:i-v+m]+out[i-v:i-v+m]*g
  mix[k]+=out
mix[:,:S]*=np.linspace(0,1,S)
mix[:,-3*S:]*=np.cos(np.linspace(0,1,3*S)*np.pi/2)**2
mix=np.tanh(mix*1.24)
mix*=.826/float(np.max(np.abs(mix)))
print('seconds',N/S,'peak',np.max(np.abs(mix)),'rms',np.mean(mix**2)**.5)
with wave.open(str(root/'score.wav'),'wb') as f:
 f.setparams((2,2,S,N,'NONE','not compressed'))
 f.writeframes(np.rint(mix.T*32767).astype('<i2').tobytes())
