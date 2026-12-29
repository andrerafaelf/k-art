import { BOARD, LAYERS } from './paint.ts';
import { HALF, N } from './geometry.ts';

export const VERTEX = `#version 300 es
in vec2 q; out vec2 v; void main(){ v=q; gl_Position=vec4(q,0.,1.); }`;

// One triangle over the whole view. Each pixel looks along its own ray: up into
// the sky and the mountains, or down to the ground, where it finds the closest
// stretch of road and works out what is painted there.
export const fragment = (len: number) => `#version 300 es
precision highp float; precision highp int; precision highp usampler2D; precision highp sampler2DArray;
in vec2 v; out vec4 o;
uniform usampler2D near; uniform highp sampler2D pts; uniform sampler2D grit; uniform sampler2DArray board;
uniform vec3 eye, fwd, rgt, up; uniform vec2 lens, res; uniform float speed, fresh, time, high; uniform int current;
uniform vec4 box; uniform float boards[${LAYERS}];
const int N=${N}; const float LEN=${len.toFixed(4)}, HALF=${HALF.toFixed(2)};
vec4 n4(vec2 p){ return texture(grit,p); }
float soft(vec2 p){ return textureLod(grit,p/512.,0.).r; }
float fbm(vec2 p){ return soft(p)*.5+soft(p*2.03+7.)*.27+soft(p*4.1+19.)*.15+soft(p*8.3+3.)*.08; }

vec3 sky(vec3 d, float rough){
  float l=length(d.xy), e=d.z/l; vec2 c0=d.xy/l;
  float cl=fbm(c0*14.+vec2(e*20.+time*.02,-e*16.));
  vec3 c=mix(vec3(.60,.71,.78),vec3(.98,1.,1.),smoothstep(.28,.62,cl));
  c=mix(c,vec3(.50,.68,.80),smoothstep(.45,1.5,e));
  float sh=.0022+rough;
  for(int i=0;i<4;i++){ float k=float(i);
    float big=fbm(c0*(2.6+k*1.1)+k*17.+4.), h=(.62-.135*k)*(.12+1.35*big*big*1.7);
    float bush=fbm(c0*(150.+70.*k)+k*9.); h+=(.004+.0055*k)*bush*2.;
    float m=smoothstep(h+sh,h-sh,e); if(m<=0.) continue;
    float gully=fbm(c0*(26.+10.*k)+vec2(e*9.,-e*7.)), leaf=fbm(c0*(150.+60.*k)+vec2(e*210.,-e*170.));
    vec3 g=mix(vec3(.36,.50,.55),vec3(.055,.125,.075),k/3.)*(.62+.55*gully+.42*(leaf-.4)*(.5+.3*k));
    g=mix(g,g*vec3(1.35,1.4,.9),smoothstep(.5,.7,gully)*.5);
    float mist=smoothstep(.75,.12,e/h)*(.85-.17*k)*smoothstep(.22,.62,fbm(c0*(8.+k*2.)+vec2(e*7.-time*.012,e*5.+k*6.)));
    c=mix(c,mix(g,vec3(.86,.93,.96),mist),m); }
  c=mix(c,vec3(.60,.72,.75),smoothstep(.06,.0,e)*.72);
  return c;
}
// Share of a repeating stripe seen through a window of width w
float stripes(float x,float period,float w){ w=max(w,1e-4); float a=(x-w*.5)/period,b=(x+w*.5)/period; vec2 q=vec2(a,b); vec2 F=floor(q)*.5+min(fract(q),.5); return clamp((F.y-F.x)*period/w,0.,1.); }

void main(){
  vec3 d=fwd+v.x*lens.x*rgt+v.y*lens.y*up;
  vec3 dn=normalize(d);
  vec3 col;
  if(dn.z>-.0012){ col=sky(dn,0.); }
  else {
    float t=-eye.z/d.z; vec2 p=eye.xy+d.xy*t; float dist=t*length(d);
    ivec2 sz=textureSize(near,0); vec2 gc=(p-box.xy)/box.zw*vec2(sz)-.5;
    float best=1e9,s=0.,lat=0.,rl=0.; vec2 tn=vec2(1,0); vec4 by=vec4(0.);
    // Two of the closest map cells, so the edge between two stretches of road stays clean
    for(int m=0;m<4;m+=3){ int id=int(texelFetch(near,clamp(ivec2(floor(gc))+ivec2(m&1,m>>1),ivec2(0),sz-1),0).r);
    for(int k=-3;k<3;k++){ int i=(id+k+N)%N,j=(i+1)%N; vec4 A=texelFetch(pts,ivec2(i,0),0),B=texelFetch(pts,ivec2(j,0),0);
      vec2 ab=B.xy-A.xy,ap=p-A.xy; float h=clamp(dot(ap,ab)/dot(ab,ab),0.,1.); vec2 r=ap-ab*h; float q=dot(r,r);
      if(q<best){ best=q; tn=normalize(ab); lat=dot(r,vec2(-tn.y,tn.x)); s=(float(i)+h)*LEN/float(N); rl=mix(A.w,B.w,h);
        by=mix(texelFetch(pts,ivec2(i,1),0),texelFetch(pts,ivec2(j,1),0),h); } } }
    float ad=sqrt(best); lat=ad*sign(lat);
    // Size of a pixel on the ground, across and along the road
    float pix=t*lens.y*2./res.y, sl=max(abs(dn.z),.02); float al=abs(dot(normalize(d.xy+1e-6),tn));
    float wa=pix*mix(1./sl,1.,al)*1.1, ws=pix*mix(1.,1./sl,al)*1.1+speed*.55;
    float aa=wa*.7+.012;
    // Asphalt: stones, patches, joints; at speed it turns into streaks along the road
    float fine=n4(p*.42).r*.6+n4(p*1.13).g*.4, streak=n4(vec2(lat*.42,s*.013)).b*.6+n4(vec2(lat*1.1,s*.02)).a*.4;
    float st=mix(fine,streak,speed);
    float patchy=fbm(p*.55), big=fbm(p*.09+40.);
    vec3 as=vec3(.215,.228,.240)*(.62+.8*st)*(.78+.42*patchy);
    float marks=exp(-pow((lat-rl)/1.15,2.))*.75+exp(-pow((lat-rl-.55)/.16,2.))*.32+exp(-pow((lat-rl+.55)/.16,2.))*.32;
    marks*=.55+.7*n4(vec2(lat*.07,s*.0021)).r;
    as*=1.-.5*clamp(marks,0.,1.);
    // Grass, with the woods closing in further from the road
    float gn=fbm(p*1.7), gf=n4(p*.3).g, patchG=fbm(p*.16+9.);
    vec3 grass=mix(vec3(.070,.150,.070),vec3(.200,.315,.120),gn*.7+patchG*.35)*(.60+.8*gf);
    float woods=smoothstep(17.,30.,ad+(fbm(p*.13)-.5)*26.);
    vec3 trees=mix(vec3(.018,.050,.030),vec3(.085,.165,.075),fbm(p*.62+3.)*1.25-.12);
    grass=mix(grass,trees,woods);
    vec3 c=grass; float wet=.12;
    float wear=smoothstep(.20,.52,n4(p*.31).b*.55+fbm(p*2.2)*.6);
    // Beside the road on this side: how much kerb, then metres of painted run-off
    float kerbW=1.05*(lat<0.?by.x:by.y), paintW=lat<0.?by.z:by.w;
    float out1=HALF+kerbW, out2=out1+paintW;
    float inA=(1.-smoothstep(out2-aa-.05,out2+aa+.05,ad))*smoothstep(.05,.5,paintW);
    c=mix(c,vec3(.13,.55,.88)*(.70+.42*st)*mix(.72,1.,wear),inA); wet=mix(wet,.55,inA);
    float inK=(1.-smoothstep(out1-aa,out1+aa,ad))*smoothstep(.04,.22,kerbW);
    float kb=stripes(s,2.6,ws); vec3 kerb=mix(vec3(.86,.89,.90),vec3(.05,.43,.80),kb)*(.86+.30*st);
    kerb*=1.-.42*exp(-pow((ad-HALF)/.35,2.)); c=mix(c,kerb,inK); wet=mix(wet,.4,inK);
    float inR=1.-smoothstep(HALF-aa,HALF+aa,ad); c=mix(c,as,inR); wet=mix(wet,1.,inR);
    float wl=1.-smoothstep(.0,aa,abs(ad-HALF+.18)-.06); c=mix(c,vec3(.80,.83,.84)*mix(.45,1.,wear),wl*inR*.9);
    // What is painted on the road. It is drawn for a driver, so it fades before the view from above
    float seen=1.-smoothstep(.0,.35,high);
    if(ad<HALF&&seen>0.) for(int i=0;i<${LAYERS};i++){ float y=(s-boards[i])/${BOARD.toFixed(1)}; if(y>0.&&y<1.){
      vec2 uv=vec2(lat/7.4+.5,1.-y); if(uv.x<0.||uv.x>1.) continue;
      vec4 b=vec4(0.); float e=speed*.0072; vec2 gx=vec2(wa/7.4,0.),gy=vec2(0.,(ws-speed*.4)/${BOARD.toFixed(1)});
      for(int k=-3;k<=3;k++) b+=textureGrad(board,vec3(uv+vec2(0.,float(k)*e),float(i)),gx,gy)/7.;
      float w=mix(1.,smoothstep(.10,.44,n4(p*.45).g*.5+fbm(p*1.4+9.)*.62),.8); w*=1.-.35*clamp(marks,0.,1.);
      float new=i==current?1.-smoothstep(fresh-1.5,fresh,s-boards[i]):1.;
      c=mix(c,b.rgb/max(b.a,.001)*(1.+.16*st),b.a*w*.98*new*seen); } }
    // Water: a film everywhere, standing in the low spots
    float pool=smoothstep(.52,.60,big*.72+patchy*.30)*wet;
    float rough=mix(.16,.006,pool);
    vec2 rip=(vec2(n4(p*.11+time*.004).r,n4(p*.11-time*.005).g)-.5)*mix(.09,.008,pool)*(1.-.6*speed);
    vec3 r=reflect(dn,normalize(vec3(rip,1.)));  r.z=abs(r.z)+.004;
    float fr=.035+.965*pow(1.-max(-dn.z,0.),5.); fr*=mix(.38*wet,1.,pool);
    c*=mix(1.,mix(.62,.9,high),pool);
    if(high<.98) c=mix(c,sky(normalize(r),rough),clamp(fr,0.,.92));
    float fog=1.-exp(-max(dist-22.,0.)*.0062*(1.-high)); c=mix(c,vec3(.60,.72,.75),fog*.92);
    col=mix(c,c*mix(1.12,.42,smoothstep(20.,64.,ad)),high);
  }
  col*=1.18; col=pow(max(col,0.),vec3(.80)); col=mix(col,col*col*(3.-2.*col),.5);
  float vg=dot(v*vec2(.55,.5),v*vec2(.55,.5)); col*=1.-.26*vg;
  col+=(texelFetch(grit,ivec2(gl_FragCoord.xy)%512,0).r-.5)*.018;
  o=vec4(col,1.);
}`;
