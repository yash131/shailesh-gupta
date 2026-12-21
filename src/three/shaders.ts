export const vertex = /* glsl */ `
attribute vec3 monogram,wave,knot,helix,stars,globe,halo;
attribute float seed;
uniform float stage,clockTime,velocity,job,scalePx,burstAge,force,loading,trail;
uniform vec2 pointer,center,hit;
uniform float radius;
varying float alpha,stretch,sparkle;
float hash(vec2 p){return fract(sin(dot(p,vec2(17.41,83.17)))*4517.73);}
float corner(vec2 i,vec2 d){
float a=hash(i)*6.28318;
return pow(max(.5-dot(d,d),0.),4.)*dot(d,vec2(cos(a),sin(a)));}
float simplex(vec2 p){
vec2 i=floor(p+dot(p,vec2(.3660254)));
vec2 d=p-i+dot(i,vec2(.2113249));
vec2 j=d.x>d.y?vec2(1,0):vec2(0,1);
return 70.*(corner(i,d)+corner(i+j,d-j+.2113249)+corner(i+1.,d-.5773503));}
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float easeAt(float n){return smoothstep(n+.06,n+.94,stage);}
void main(){
float t=clockTime-trail*.055;
vec3 p=position;
if(length(p)<1.24)p.xz=turn(t*.095)*p.xz;
p=mix(p,monogram*.83,easeAt(0.));
vec3 plane=wave;plane.y+=.32*sin(3.*plane.x+t+plane.z*2.);
p=mix(p,plane,easeAt(1.));
p=mix(p,knot,easeAt(2.));
vec3 strand=helix;strand.xz=turn(t*.36)*strand.xz;
p=mix(p,strand,easeAt(3.));
p=mix(p,stars,easeAt(4.));
vec3 earth=globe;earth.xz=turn(t*.23)*earth.xz;
p=mix(p,earth,easeAt(5.));
p=mix(p,halo,easeAt(6.));
float scatter=pow(sin(fract(stage)*3.14159),4.);
p+=normalize(position+.0001)*scatter*(.24+seed*1.5);
p=mix(p,monogram*.83,loading);
p*=1.+.024*sin(t*1.3)+.022*simplex(p.xy+t*.23);
p.y+=.013*sin(seed*340.+t);
p.xy=turn(.055*sin(t*.56)+.08*sin(t*.2))*p.xy;
p.xy=turn(-.26*clamp(1.-stage,0.,1.)*(1.-loading))*p.xy;
p.xy=p.xy*radius+center;p.z*=radius;
vec2 delta=p.xy-pointer;
if(abs(force)>.002){
float weight=exp(-dot(delta,delta)*2.5)*force;
p.xy+=weight*(turn(1.8)*delta-delta+.14*normalize(delta+.0001));
}
float pulse=0.;
if(burstAge<1.){
vec2 impact=p.xy-hit;
pulse=exp(-pow(abs(length(impact)-burstAge*4.)*5.,2.))*max(0.,1.-burstAge);
p.xy+=normalize(impact+.0001)*pulse*.48;
}
vec4 mv=modelViewMatrix*vec4(p,1.);
gl_Position=projectionMatrix*mv;
float twinkle=.5+.5*sin(t*(1.+seed*2.)+seed*210.);
float hot=step(abs(job-floor((1.45-helix.y)/2.9*5.)),.1)*step(3.6,stage)*step(stage,4.4)+pulse;
// Point sprites rasterize a square, even for narrow streaks.
stretch=1.+min(abs(velocity)*.047,.72)+trail*.05;
sparkle=step(.85,seed);
gl_PointSize=min(18.,(1.+.18*sparkle)*scalePx*(2.3+4.*seed+twinkle*2.+hot*5.)*6./max(1.,-mv.z)*stretch);
alpha=(1.-.38*sparkle)*(.54+.44*twinkle+hot)* (trail>0.?.13:1.);
}`;
export const fragment = /* glsl */ `
varying float alpha,stretch,sparkle;
void main(){vec2 q=gl_PointCoord-.5;q.x*=stretch;float r=length(q)*2.;
if(r>1.) discard;
// Hex palette is sRGB. Decode before Three applies output color management.
vec3 core=vec3(245.,163.,0.)/255.;
vec3 edge=vec3(255.,214.,10.)/255.;
vec3 pale=vec3(255.,243.,196.)/255.;
// Decode constants rather than doing a power function on each fragment.
vec3 c=mix(sRGBTransferEOTF(vec4(core,1.)).rgb,
           sRGBTransferEOTF(vec4(edge,1.)).rgb,smoothstep(.07,.68,r));
c=mix(c,sRGBTransferEOTF(vec4(pale,1.)).rgb,sparkle);
gl_FragColor=vec4(c,min(1.,alpha*(1.-smoothstep(.22,.99,r))));
#include <colorspace_fragment>
}`;
