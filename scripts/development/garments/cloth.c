// Small position-based cloth solver. reach > 0 keeps every point within that distance of its anchor. Panels start inflated and shrink to their flat pattern lengths.
#include <math.h>
#include <string.h>
#include <stdlib.h>
typedef float f;
void simulate(int n,f*x,const f*w,int ne,const int*e,const f*L,int nb,const int*b,const f*B,int nt,const int*t,const f*pz,const f*anchor,const f*aw,f pressure,f gravity,int steps,f damp,f bend,f reach){
  f*v=calloc(3*n,4),*p=malloc(12*n),*F=malloc(12*n);const f h=1.f/90;
  for(int s=0;s<steps;s++){
    f P=pressure;memset(F,0,12*n);
    for(int k=0;k<nt;k++){const int*q=t+3*k;f*a=x+3*q[0],*bb=x+3*q[1],*c=x+3*q[2];f u[3],g[3];for(int i=0;i<3;i++){u[i]=bb[i]-a[i];g[i]=c[i]-a[i];}
      f nx=u[1]*g[2]-u[2]*g[1],ny=u[2]*g[0]-u[0]*g[2],nz=u[0]*g[1]-u[1]*g[0];f m=(pz[q[0]]+pz[q[1]]+pz[q[2]])/3*P/6;
      for(int j=0;j<3;j++){F[3*q[j]]+=nx*P/6;F[3*q[j]+1]+=ny*P/6*.5f;F[3*q[j]+2]+=nz*m;}}
    for(int i=0;i<n;i++)for(int k=0;k<3;k++){v[3*i+k]=(v[3*i+k]+h*(F[3*i+k]*w[i]-(k==1?gravity:0)))*damp;p[3*i+k]=x[3*i+k]+h*v[3*i+k];}
    for(int it=0;it<28;it++){
      for(int k=0;k<ne;k++){f*a=p+3*e[2*k],*c=p+3*e[2*k+1];f d[3]={c[0]-a[0],c[1]-a[1],c[2]-a[2]},l=sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])+1e-9f,q=.5f*(l-L[k])/l;if(l<L[k])q*=.55f;for(int i=0;i<3;i++){a[i]+=d[i]*q;c[i]-=d[i]*q;}}
      for(int k=0;k<nb;k++){f*a=p+3*b[2*k],*c=p+3*b[2*k+1];f d[3]={c[0]-a[0],c[1]-a[1],c[2]-a[2]},l=sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])+1e-9f,q=.5f*bend*(l-B[k])/l;for(int i=0;i<3;i++){a[i]+=d[i]*q;c[i]-=d[i]*q;}}
    }
    for(int i=0;i<n;i++)if(aw[i]>0)for(int k=0;k<3;k++)p[3*i+k]+=(anchor[3*i+k]-p[3*i+k])*aw[i];
    if(reach>0)for(int i=0;i<n;i++){f*a=p+3*i;const f*c=anchor+3*i;f d[3]={a[0]-c[0],a[1]-c[1],a[2]-c[2]},l=sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]);if(l>reach)for(int k=0;k<3;k++)a[k]=c[k]+d[k]*reach/l;}
    for(int i=0;i<3*n;i++){v[i]=(p[i]-x[i])/h;x[i]=p[i];}
  }
  free(v);free(p);free(F);
}
