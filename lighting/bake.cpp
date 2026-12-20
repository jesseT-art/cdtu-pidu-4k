// Precompute local diffuse sky visibility in a hemisphere, in world metres.
// Input: panel packing emitted by tools/baker.js. Output: 8-bit linear visibility.
#include <algorithm>
#include <atomic>
#include <cfloat>
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <thread>
#include <vector>
#include <cassert>
using namespace std;
struct V{
 float x,y,z;
 float operator[](int k) const{return k==0?x:k==1?y:z;}
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}
 V operator*(float k)const{return{x*k,y*k,z*k};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 float len()const{return sqrtf(dot(*this));}
 V norm()const{return *this*(1.f/max(.0000001f,len()));}
 V recip()const{return {1.f/x,1.f/y,1.f/z};}
};
V minV(V a,V b){return{min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
V maxV(V a,V b){return{max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
struct Panel{float x,y,w,h,n; V p[4],normal;};
struct Triangle{V v,e,f,center;int panel;};
struct Node{
 V lo={FLT_MAX,FLT_MAX,FLT_MAX},hi={-FLT_MAX,-FLT_MAX,-FLT_MAX};
 int start=0,end=0,right=0,axis=0;
 void add(V p){lo=minV(lo,p);hi=maxV(hi,p);}
};
vector<Panel> panels;
vector<Triangle> tri;
vector<Node> tree;
int build(int i,int j){
 Node slot;V m={FLT_MAX,FLT_MAX,FLT_MAX},M=m*(-1);
 for(int k=i;k<j;k++){
  Triangle& t=tri[k];slot.add(t.v);slot.add(t.v+t.e);slot.add(t.v+t.f);
  m=minV(m,t.center);M=maxV(M,t.center);
 }
 int idx=tree.size();tree.push_back(slot);
 if(j-i<=6){tree[idx].start=i;tree[idx].end=j;return idx;}
 auto d=M-m;int axis=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);
 int t=(i+j)/2;
 nth_element(tri.begin()+i,tri.begin()+t,tri.begin()+j,[axis](const auto& a,const auto& b){return a.center[axis]<b.center[axis];});
 tree[idx].axis=axis;build(i,t);int right=build(t,j);tree[idx].right=right;
 return idx;
}
inline bool hitBox(const Node& box,const V& o,const V& inv,float nearest){
 auto a=box.lo-o,b=box.hi-o;
 V l={a.x*inv.x,a.y*inv.y,a.z*inv.z},h={b.x*inv.x,b.y*inv.y,b.z*inv.z};
 V mn=minV(l,h),mx=maxV(l,h);
 return max(max(mn.x,mn.y),max(mn.z,0.f))<=min(min(mx.x,mx.y),min(mx.z,nearest));
}
inline float ray(int panel,V o,V dir){
 V inv=dir.recip();
 int stack[48],n=1;stack[0]=0;
 float nearest=15.f;
 while(n){
  int k=stack[--n];const auto &node=tree[k];
  if(!hitBox(node,o,inv,nearest))continue;
  if(node.right){
   if(dir[node.axis]>=0){stack[n++]=node.right;stack[n++]=k+1;}
   else{stack[n++]=k+1;stack[n++]=node.right;}
  }else for(int j=node.start;j<node.end;j++){
   const auto &t=tri[j];if(t.panel==panel)continue;
   auto h=dir.cross(t.f);float det=h.dot(t.e);
   if(fabsf(det)<.0000001f)continue;
   float f=1.f/det;
   auto s=o-t.v;float u=s.dot(h)*f;if(u<0||u>1)continue;
   auto q=s.cross(t.e);float v=dir.dot(q)*f;if(v<0||v>1-u)continue;
   float time=t.f.dot(q)*f;if(time>.002f&&time<nearest)nearest=time;
  }
 }
 // Ground bounce prevents cavities under low canopies from going pitch black.
 if(dir.y<-.001f&&o.y>0&&-o.y/dir.y<nearest)return .31f/(1-1.3f*o.y/dir.y);
 if(nearest>=15.f)return 0;
 return (1.f-nearest/15)/(1+.61f*nearest);
}
int width,height,samples=40;vector<unsigned char> out;
atomic<int> jobs(0);
vector<V> local;
void solve(){
 vector<V> hemi(samples);
 for(;;){
  int start=jobs.fetch_add(16);if(start>=panels.size())return;
  for(int index=start;index<(int)min(panels.size(),size_t(start+16));index++){
   const Panel& p=panels[index];
   int w=p.w,h=p.h,x=p.x,y=p.y;
   V normal=p.normal.norm(),tangent=(fabsf(normal.y)>.96?V{1,0,0}:V{0,1,0}).cross(normal).norm(),vertical=normal.cross(tangent);
   for(int j=0;j<samples;j++)hemi[j]=normal*local[j].z+tangent*local[j].x+vertical*local[j].y;
   float du=min(.3f,.057f/max(.02f,(p.p[1]-p.p[0]).len()));
   float dv=min(.3f,.057f/max(.02f,(p.p[3]-p.p[0]).len()));
   for(int j=0;j<h;j++)for(int i=0;i<w;i++){
    float u=w<=1?.5f:clamp(i/float(w-1),du,1-du),v=h<=1?.5f:clamp(j/float(h-1),dv,1-dv);
    V pt;
    if(p.n>3){
     V low=p.p[0]*(1-u)+p.p[1]*u,high=p.p[3]*(1-u)+p.p[2]*u;
     pt=low*(1-v)+high*v;
    }else{
     if(u+v>.99f){float s=.99f/(u+v);u*=s;v*=s;}
     pt=p.p[0]*(1-u-v)+p.p[1]*u+p.p[3]*v;
    }
    pt=pt+normal*.021f;
    float value=0;
    for(V dir:hemi)value+=ray(index,pt,dir);
    float occ=clamp(.99f*value/samples,0.f,.77f);
    out[(y+j)*width+x+i]=roundf(255*(1-occ));
   }
  }
 }
}
int main(int argc,char**argv){
 if(argc<5)return 1;
 auto now=chrono::steady_clock::now();FILE *file=fopen(argv[1],"rb");if(!file)return 2;
 fseek(file,0,SEEK_END);auto count=ftell(file)/sizeof(Panel);rewind(file);panels.resize(count);
 if(fread(panels.data(),sizeof(Panel),count,file)!=count)return 2;fclose(file);
 width=atoi(argv[3]);height=atoi(argv[4]);if(argc>5)samples=max(1,atoi(argv[5]));
 out.resize(width*height,255);
 vector<unsigned char> check(out.size(),0);int area=0;
 for(int k=0;k<panels.size();k++){
  auto &q=panels[k];
  assert(q.x+q.w<=width&&q.y+q.h<=height&&q.x>=0&&q.y>=0);
  for(int j=q.y;j<q.y+q.h;j++)for(int i=q.x;i<q.x+q.w;i++){assert(!check[j*width+i]);check[j*width+i]=1;area++;}
  auto add=[&](V a,V b,V c){if((b-a).cross(c-a).len()>1.e-6f)tri.push_back({a,b-a,c-a,(a+b+c)*(1.f/3),k});};
  if(q.n>3){add(q.p[0],q.p[1],q.p[2]);add(q.p[0],q.p[2],q.p[3]);}
  else add(q.p[0],q.p[1],q.p[3]);
 }
 check.clear();build(0,tri.size());
 for(int i=0;i<samples;i++){
  float t=(i+.5f)/samples,r=sqrtf(t),a=2.39996323f*i+.078f;
  local.push_back({r*cosf(a),r*sinf(a),sqrtf(1-t)});
 }
 printf("%zu panels %zu triangles %zu nodes %d pixels %lld rays\n",count,tri.size(),tree.size(),area,(long long)area*samples);fflush(stdout);
 vector<thread> pool;int ncpu=argc>6?atoi(argv[6]):6;
 for(int i=0;i<ncpu;i++)pool.emplace_back(solve);
 for(auto& t:pool)t.join();
 auto dest=fopen(argv[2],"wb");if(!dest)return 3;fwrite(out.data(),1,out.size(),dest);fclose(dest);
 printf("elapsed %.3fs\n",chrono::duration<double>(chrono::steady_clock::now()-now).count());
}
