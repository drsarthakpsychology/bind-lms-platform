var ah=0,Nl=1,oh=2;var rs=1,lh=2,zs=3,Xi=0,dn=1,fi=2,pi=0,ks=1,Ul=2,Fl=3,Ol=4,ch=5;var as=100,hh=101,uh=102,dh=103,fh=104,ph=200,mh=201,gh=202,xh=203,Bl=204,zl=205,_h=206,yh=207,vh=208,Mh=209,bh=210,Sh=211,wh=212,Th=213,Ah=214,pa=0,ma=1,ga=2,Is=3,xa=4,_a=5,ya=6,va=7,Ya=0,Eh=1,Ch=2,jn=0,kl=1,Vl=2,Gl=3,Hl=4,Wl=5,Xl=6,ql=7,Al="attached",Rh="detached",Yl=300,qi=301,os=302,Za=303,Ja=304,Er=306,Ma=1e3,li=1001,ba=1002,an=1003,Ih=1004;var Cr=1005;var hn=1006,$a=1007;var Qn=1008;var Rn=1009,Zl=1010,Jl=1011,Vs=1012,Ka=1013,ti=1014,Wn=1015,ei=1016,ja=1017,Qa=1018,Gs=1020,$l=35902,Kl=35899,jl=1021,Ql=1022,On=1023,hi=1026,Yi=1027,tc=1028,to=1029,Zi=1030,eo=1031;var no=1033,Rr=33776,Ir=33777,Pr=33778,Lr=33779,io=35840,so=35841,ro=35842,ao=35843,oo=36196,lo=37492,co=37496,ho=37488,uo=37489,Dr=37490,fo=37491,po=37808,mo=37809,go=37810,xo=37811,_o=37812,yo=37813,vo=37814,Mo=37815,bo=37816,So=37817,wo=37818,To=37819,Ao=37820,Eo=37821,Co=36492,Ro=36494,Io=36495,Po=36283,Lo=36284,Nr=36285,Do=36286;var lr=2300,Sa=2301,da=2302,El=2303,Cl=2400,Rl=2401,Il=2402;var Ph=3200;var No=0,Lh=1,Ci="",tn="srgb",cr="srgb-linear",hr="linear",be="srgb";var fa=7680;var Dh=519,Nh=512,Uh=513,Fh=514,Uo=515,Oh=516,Bh=517,Fo=518,zh=519,kh=35044;var ec="300 es",$n=2e3,Ps=2001;function zu(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function ku(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function ur(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Vh(){let n=ur("canvas");return n.style.display="block",n}var Nc={},Ls=null;function nc(...n){let t="THREE."+n.shift();Ls?Ls("log",t,...n):console.log(t,...n)}function Gh(n){let t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Xt(...n){n=Gh(n);let t="THREE."+n.shift();if(Ls)Ls("warn",t,...n);else{let e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function Yt(...n){n=Gh(n);let t="THREE."+n.shift();if(Ls)Ls("error",t,...n);else{let e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function es(...n){let t=n.join(" ");t in Nc||(Nc[t]=!0,Xt(...n))}function Hh(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var Wh={[pa]:ma,[ga]:ya,[xa]:va,[Is]:_a,[ma]:pa,[ya]:ga,[va]:xa,[_a]:Is},ui=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},pn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var el=Math.PI/180,wa=180/Math.PI;function Hs(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(pn[n&255]+pn[n>>8&255]+pn[n>>16&255]+pn[n>>24&255]+"-"+pn[t&255]+pn[t>>8&255]+"-"+pn[t>>16&15|64]+pn[t>>24&255]+"-"+pn[e&63|128]+pn[e>>8&255]+"-"+pn[e>>16&255]+pn[e>>24&255]+pn[i&255]+pn[i>>8&255]+pn[i>>16&255]+pn[i>>24&255]).toLowerCase()}function ue(n,t,e){return Math.max(t,Math.min(e,n))}function Vu(n,t){return(n%t+t)%t}function nl(n,t,e){return(1-e)*n+e*t}function nr(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:case Uint8ClampedArray:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function An(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var oc=class oc{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ue(this.x,t.x,e.x),this.y=ue(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ue(this.x,t,e),this.y=ue(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ue(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ue(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*s+t.x,this.y=r*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};oc.prototype.isVector2=!0;var ce=oc,Ge=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,a,o){let l=i[s+0],c=i[s+1],f=i[s+2],x=i[s+3],h=r[a+0],d=r[a+1],g=r[a+2],M=r[a+3];if(x!==M||l!==h||c!==d||f!==g){let u=l*h+c*d+f*g+x*M;u<0&&(h=-h,d=-d,g=-g,M=-M,u=-u);let m=1-o;if(u<.9995){let A=Math.acos(u),P=Math.sin(A);m=Math.sin(m*A)/P,o=Math.sin(o*A)/P,l=l*m+h*o,c=c*m+d*o,f=f*m+g*o,x=x*m+M*o}else{l=l*m+h*o,c=c*m+d*o,f=f*m+g*o,x=x*m+M*o;let A=1/Math.sqrt(l*l+c*c+f*f+x*x);l*=A,c*=A,f*=A,x*=A}}t[e]=l,t[e+1]=c,t[e+2]=f,t[e+3]=x}static multiplyQuaternionsFlat(t,e,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],f=i[s+3],x=r[a],h=r[a+1],d=r[a+2],g=r[a+3];return t[e]=o*g+f*x+l*d-c*h,t[e+1]=l*g+f*h+c*x-o*d,t[e+2]=c*g+f*d+o*h-l*x,t[e+3]=f*g-o*x-l*h-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),f=o(s/2),x=o(r/2),h=l(i/2),d=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=h*f*x+c*d*g,this._y=c*d*x-h*f*g,this._z=c*f*g+h*d*x,this._w=c*f*x-h*d*g;break;case"YXZ":this._x=h*f*x+c*d*g,this._y=c*d*x-h*f*g,this._z=c*f*g-h*d*x,this._w=c*f*x+h*d*g;break;case"ZXY":this._x=h*f*x-c*d*g,this._y=c*d*x+h*f*g,this._z=c*f*g+h*d*x,this._w=c*f*x-h*d*g;break;case"ZYX":this._x=h*f*x-c*d*g,this._y=c*d*x+h*f*g,this._z=c*f*g-h*d*x,this._w=c*f*x+h*d*g;break;case"YZX":this._x=h*f*x+c*d*g,this._y=c*d*x+h*f*g,this._z=c*f*g-h*d*x,this._w=c*f*x-h*d*g;break;case"XZY":this._x=h*f*x-c*d*g,this._y=c*d*x-h*f*g,this._z=c*f*g+h*d*x,this._w=c*f*x+h*d*g;break;default:Xt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],f=e[6],x=e[10],h=i+o+x;if(h>0){let d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(f-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>x){let d=2*Math.sqrt(1+i-o-x);this._w=(f-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>x){let d=2*Math.sqrt(1+o-i-x);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+f)/d}else{let d=2*Math.sqrt(1+x-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+f)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ue(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,f=e._w;return this._x=i*f+a*o+s*c-r*l,this._y=s*f+a*l+r*o-i*c,this._z=r*f+a*c+i*l-s*o,this._w=a*f-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),f=Math.sin(c);l=Math.sin(l*c)/f,e=Math.sin(e*c)/f,this._x=this._x*l+i*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},lc=class lc{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Uc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Uc.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*i),f=2*(o*e-r*s),x=2*(r*i-a*e);return this.x=e+l*c+a*x-o*f,this.y=i+l*f+o*c-r*x,this.z=s+l*x+r*f-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ue(this.x,t.x,e.x),this.y=ue(this.y,t.y,e.y),this.z=ue(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ue(this.x,t,e),this.y=ue(this.y,t,e),this.z=ue(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ue(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return il.copy(this).projectOnVector(t),this.sub(il)}reflect(t){return this.sub(il.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ue(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};lc.prototype.isVector3=!0;var Y=lc,il=new Y,Uc=new Ge,cc=class cc{constructor(t,e,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c)}set(t,e,i,s,r,a,o,l,c){let f=this.elements;return f[0]=t,f[1]=s,f[2]=o,f[3]=e,f[4]=r,f[5]=l,f[6]=i,f[7]=a,f[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],f=i[4],x=i[7],h=i[2],d=i[5],g=i[8],M=s[0],u=s[3],m=s[6],A=s[1],P=s[4],S=s[7],w=s[2],E=s[5],C=s[8];return r[0]=a*M+o*A+l*w,r[3]=a*u+o*P+l*E,r[6]=a*m+o*S+l*C,r[1]=c*M+f*A+x*w,r[4]=c*u+f*P+x*E,r[7]=c*m+f*S+x*C,r[2]=h*M+d*A+g*w,r[5]=h*u+d*P+g*E,r[8]=h*m+d*S+g*C,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],f=t[8];return e*a*f-e*o*c-i*r*f+i*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],f=t[8],x=f*a-o*c,h=o*l-f*r,d=c*r-a*l,g=e*x+i*h+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let M=1/g;return t[0]=x*M,t[1]=(s*c-f*i)*M,t[2]=(o*i-s*a)*M,t[3]=h*M,t[4]=(f*e-s*l)*M,t[5]=(s*r-o*e)*M,t[6]=d*M,t[7]=(i*l-c*e)*M,t[8]=(a*e-i*r)*M,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return es("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(sl.makeScale(t,e)),this}rotate(t){return es("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(sl.makeRotation(-t)),this}translate(t,e){return es("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(sl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};cc.prototype.isMatrix3=!0;var $t=cc,sl=new $t,Fc=new $t().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Oc=new $t().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Gu(){let n={enabled:!0,workingColorSpace:cr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===be&&(s.r=Ai(s.r),s.g=Ai(s.g),s.b=Ai(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===be&&(s.r=Rs(s.r),s.g=Rs(s.g),s.b=Rs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ci?hr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return es("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return es("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[cr]:{primaries:t,whitePoint:i,transfer:hr,toXYZ:Fc,fromXYZ:Oc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:tn},outputColorSpaceConfig:{drawingBufferColorSpace:tn}},[tn]:{primaries:t,whitePoint:i,transfer:be,toXYZ:Fc,fromXYZ:Oc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:tn}}}),n}var he=Gu();function Ai(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Rs(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var gs,Ta=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{gs===void 0&&(gs=ur("canvas")),gs.width=t.width,gs.height=t.height;let s=gs.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=gs}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ur("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ai(r[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Ai(e[i]/255)*255):e[i]=Ai(e[i]);return{data:e,width:t.width,height:t.height}}else return Xt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Hu=0,Ds=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Hu++}),this.uuid=Hs(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(rl(s[a].image)):r.push(rl(s[a]))}else r=rl(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function rl(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Ta.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Xt("Texture: Unable to serialize Texture."),{})}var Wu=0,al=new Y,on=class n extends ui{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=li,s=li,r=hn,a=Qn,o=On,l=Rn,c=n.DEFAULT_ANISOTROPY,f=Ci){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Wu++}),this.uuid=Hs(),this.name="",this.source=new Ds(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ce(0,0),this.repeat=new ce(1,1),this.center=new ce(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new $t,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(al).x}get height(){return this.source.getSize(al).y}get depth(){return this.source.getSize(al).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Xt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Xt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Yl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ma:t.x=t.x-Math.floor(t.x);break;case li:t.x=t.x<0?0:1;break;case ba:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ma:t.y=t.y-Math.floor(t.y);break;case li:t.y=t.y<0?0:1;break;case ba:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};on.DEFAULT_IMAGE=null;on.DEFAULT_MAPPING=Yl;on.DEFAULT_ANISOTROPY=1;var hc=class hc{constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,l=t.elements,c=l[0],f=l[4],x=l[8],h=l[1],d=l[5],g=l[9],M=l[2],u=l[6],m=l[10];if(Math.abs(f-h)<.01&&Math.abs(x-M)<.01&&Math.abs(g-u)<.01){if(Math.abs(f+h)<.1&&Math.abs(x+M)<.1&&Math.abs(g+u)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let P=(c+1)/2,S=(d+1)/2,w=(m+1)/2,E=(f+h)/4,C=(x+M)/4,y=(g+u)/4;return P>S&&P>w?P<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(P),s=E/i,r=C/i):S>w?S<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),i=E/s,r=y/s):w<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),i=C/r,s=y/r),this.set(i,s,r,e),this}let A=Math.sqrt((u-g)*(u-g)+(x-M)*(x-M)+(h-f)*(h-f));return Math.abs(A)<.001&&(A=1),this.x=(u-g)/A,this.y=(x-M)/A,this.z=(h-f)/A,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ue(this.x,t.x,e.x),this.y=ue(this.y,t.y,e.y),this.z=ue(this.z,t.z,e.z),this.w=ue(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ue(this.x,t,e),this.y=ue(this.y,t,e),this.z=ue(this.z,t,e),this.w=ue(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ue(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};hc.prototype.isVector4=!0;var ye=hc,Aa=class extends ui{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:hn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ye(0,0,t,e),this.scissorTest=!1,this.viewport=new ye(0,0,t,e),this.textures=[];let s={width:t,height:e,depth:i.depth},r=new on(s),a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:hn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Ds(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Cn=class extends Aa{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},dr=class extends on{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=li,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ea=class extends on{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=li,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var qa=class qa{constructor(t,e,i,s,r,a,o,l,c,f,x,h,d,g,M,u){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c,f,x,h,d,g,M,u)}set(t,e,i,s,r,a,o,l,c,f,x,h,d,g,M,u){let m=this.elements;return m[0]=t,m[4]=e,m[8]=i,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=f,m[10]=x,m[14]=h,m[3]=d,m[7]=g,m[11]=M,m[15]=u,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new qa().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,s=1/xs.setFromMatrixColumn(t,0).length(),r=1/xs.setFromMatrixColumn(t,1).length(),a=1/xs.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),f=Math.cos(r),x=Math.sin(r);if(t.order==="XYZ"){let h=a*f,d=a*x,g=o*f,M=o*x;e[0]=l*f,e[4]=-l*x,e[8]=c,e[1]=d+g*c,e[5]=h-M*c,e[9]=-o*l,e[2]=M-h*c,e[6]=g+d*c,e[10]=a*l}else if(t.order==="YXZ"){let h=l*f,d=l*x,g=c*f,M=c*x;e[0]=h+M*o,e[4]=g*o-d,e[8]=a*c,e[1]=a*x,e[5]=a*f,e[9]=-o,e[2]=d*o-g,e[6]=M+h*o,e[10]=a*l}else if(t.order==="ZXY"){let h=l*f,d=l*x,g=c*f,M=c*x;e[0]=h-M*o,e[4]=-a*x,e[8]=g+d*o,e[1]=d+g*o,e[5]=a*f,e[9]=M-h*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let h=a*f,d=a*x,g=o*f,M=o*x;e[0]=l*f,e[4]=g*c-d,e[8]=h*c+M,e[1]=l*x,e[5]=M*c+h,e[9]=d*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let h=a*l,d=a*c,g=o*l,M=o*c;e[0]=l*f,e[4]=M-h*x,e[8]=g*x+d,e[1]=x,e[5]=a*f,e[9]=-o*f,e[2]=-c*f,e[6]=d*x+g,e[10]=h-M*x}else if(t.order==="XZY"){let h=a*l,d=a*c,g=o*l,M=o*c;e[0]=l*f,e[4]=-x,e[8]=c*f,e[1]=h*x+M,e[5]=a*f,e[9]=d*x-g,e[2]=g*x-d,e[6]=o*f,e[10]=M*x+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Xu,t,qu)}lookAt(t,e,i){let s=this.elements;return Nn.subVectors(t,e),Nn.lengthSq()===0&&(Nn.z=1),Nn.normalize(),Di.crossVectors(i,Nn),Di.lengthSq()===0&&(Math.abs(i.z)===1?Nn.x+=1e-4:Nn.z+=1e-4,Nn.normalize(),Di.crossVectors(i,Nn)),Di.normalize(),qr.crossVectors(Nn,Di),s[0]=Di.x,s[4]=qr.x,s[8]=Nn.x,s[1]=Di.y,s[5]=qr.y,s[9]=Nn.y,s[2]=Di.z,s[6]=qr.z,s[10]=Nn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],f=i[1],x=i[5],h=i[9],d=i[13],g=i[2],M=i[6],u=i[10],m=i[14],A=i[3],P=i[7],S=i[11],w=i[15],E=s[0],C=s[4],y=s[8],T=s[12],L=s[1],O=s[5],U=s[9],_=s[13],p=s[2],N=s[6],z=s[10],B=s[14],J=s[3],Z=s[7],tt=s[11],Q=s[15];return r[0]=a*E+o*L+l*p+c*J,r[4]=a*C+o*O+l*N+c*Z,r[8]=a*y+o*U+l*z+c*tt,r[12]=a*T+o*_+l*B+c*Q,r[1]=f*E+x*L+h*p+d*J,r[5]=f*C+x*O+h*N+d*Z,r[9]=f*y+x*U+h*z+d*tt,r[13]=f*T+x*_+h*B+d*Q,r[2]=g*E+M*L+u*p+m*J,r[6]=g*C+M*O+u*N+m*Z,r[10]=g*y+M*U+u*z+m*tt,r[14]=g*T+M*_+u*B+m*Q,r[3]=A*E+P*L+S*p+w*J,r[7]=A*C+P*O+S*N+w*Z,r[11]=A*y+P*U+S*z+w*tt,r[15]=A*T+P*_+S*B+w*Q,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],f=t[2],x=t[6],h=t[10],d=t[14],g=t[3],M=t[7],u=t[11],m=t[15],A=l*d-c*h,P=o*d-c*x,S=o*h-l*x,w=a*d-c*f,E=a*h-l*f,C=a*x-o*f;return e*(M*A-u*P+m*S)-i*(g*A-u*w+m*E)+s*(g*P-M*w+m*C)-r*(g*S-M*E+u*C)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],f=t[10];return e*(a*f-o*c)-i*(r*f-o*l)+s*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],f=t[8],x=t[9],h=t[10],d=t[11],g=t[12],M=t[13],u=t[14],m=t[15],A=e*o-i*a,P=e*l-s*a,S=e*c-r*a,w=i*l-s*o,E=i*c-r*o,C=s*c-r*l,y=f*M-x*g,T=f*u-h*g,L=f*m-d*g,O=x*u-h*M,U=x*m-d*M,_=h*m-d*u,p=A*_-P*U+S*O+w*L-E*T+C*y;if(p===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let N=1/p;return t[0]=(o*_-l*U+c*O)*N,t[1]=(s*U-i*_-r*O)*N,t[2]=(M*C-u*E+m*w)*N,t[3]=(h*E-x*C-d*w)*N,t[4]=(l*L-a*_-c*T)*N,t[5]=(e*_-s*L+r*T)*N,t[6]=(u*S-g*C-m*P)*N,t[7]=(f*C-h*S+d*P)*N,t[8]=(a*U-o*L+c*y)*N,t[9]=(i*L-e*U-r*y)*N,t[10]=(g*E-M*S+m*A)*N,t[11]=(x*S-f*E-d*A)*N,t[12]=(o*T-a*O-l*y)*N,t[13]=(e*O-i*T+s*y)*N,t[14]=(M*P-g*w-u*A)*N,t[15]=(f*w-x*P+h*A)*N,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,f=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,f*o+i,f*l-s*a,0,c*l-s*o,f*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,a){return this.set(1,i,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,f=a+a,x=o+o,h=r*c,d=r*f,g=r*x,M=a*f,u=a*x,m=o*x,A=l*c,P=l*f,S=l*x,w=i.x,E=i.y,C=i.z;return s[0]=(1-(M+m))*w,s[1]=(d+S)*w,s[2]=(g-P)*w,s[3]=0,s[4]=(d-S)*E,s[5]=(1-(h+m))*E,s[6]=(u+A)*E,s[7]=0,s[8]=(g+P)*C,s[9]=(u-A)*C,s[10]=(1-(h+M))*C,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=xs.set(s[0],s[1],s[2]).length(),o=xs.set(s[4],s[5],s[6]).length(),l=xs.set(s[8],s[9],s[10]).length();r<0&&(a=-a),qn.copy(this);let c=1/a,f=1/o,x=1/l;return qn.elements[0]*=c,qn.elements[1]*=c,qn.elements[2]*=c,qn.elements[4]*=f,qn.elements[5]*=f,qn.elements[6]*=f,qn.elements[8]*=x,qn.elements[9]*=x,qn.elements[10]*=x,e.setFromRotationMatrix(qn),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,s,r,a,o=$n,l=!1){let c=this.elements,f=2*r/(e-t),x=2*r/(i-s),h=(e+t)/(e-t),d=(i+s)/(i-s),g,M;if(l)g=r/(a-r),M=a*r/(a-r);else if(o===$n)g=-(a+r)/(a-r),M=-2*a*r/(a-r);else if(o===Ps)g=-a/(a-r),M=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=f,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=x,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=M,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,a,o=$n,l=!1){let c=this.elements,f=2/(e-t),x=2/(i-s),h=-(e+t)/(e-t),d=-(i+s)/(i-s),g,M;if(l)g=1/(a-r),M=a/(a-r);else if(o===$n)g=-2/(a-r),M=-(a+r)/(a-r);else if(o===Ps)g=-1/(a-r),M=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=f,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=x,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=M,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};qa.prototype.isMatrix4=!0;var Qt=qa,xs=new Y,qn=new Qt,Xu=new Y(0,0,0),qu=new Y(1,1,1),Di=new Y,qr=new Y,Nn=new Y,Bc=new Qt,zc=new Ge,Ei=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],f=s[9],x=s[2],h=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(ue(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-f,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ue(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-x,r),this._z=0);break;case"ZXY":this._x=Math.asin(ue(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-x,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ue(x,-1,1)),Math.abs(x)<.9999999?(this._x=Math.atan2(h,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ue(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,c),this._y=Math.atan2(-x,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ue(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-f,d),this._y=0);break;default:Xt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Bc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Bc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return zc.setFromEuler(this),this.setFromQuaternion(zc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ei.DEFAULT_ORDER="XYZ";var fr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Yu=0,kc=new Y,_s=new Ge,Mi=new Qt,Yr=new Y,ir=new Y,Zu=new Y,Ju=new Ge,Vc=new Y(1,0,0),Gc=new Y(0,1,0),Hc=new Y(0,0,1),Wc={type:"added"},$u={type:"removed"},ys={type:"childadded",child:null},ol={type:"childremoved",child:null},ze=class n extends ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Yu++}),this.uuid=Hs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new Y,e=new Ei,i=new Ge,s=new Y(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Qt},normalMatrix:{value:new $t}}),this.matrix=new Qt,this.matrixWorld=new Qt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new fr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return _s.setFromAxisAngle(t,e),this.quaternion.multiply(_s),this}rotateOnWorldAxis(t,e){return _s.setFromAxisAngle(t,e),this.quaternion.premultiply(_s),this}rotateX(t){return this.rotateOnAxis(Vc,t)}rotateY(t){return this.rotateOnAxis(Gc,t)}rotateZ(t){return this.rotateOnAxis(Hc,t)}translateOnAxis(t,e){return kc.copy(t).applyQuaternion(this.quaternion),this.position.add(kc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Vc,t)}translateY(t){return this.translateOnAxis(Gc,t)}translateZ(t){return this.translateOnAxis(Hc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Mi.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Yr.copy(t):Yr.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),ir.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Mi.lookAt(ir,Yr,this.up):Mi.lookAt(Yr,ir,this.up),this.quaternion.setFromRotationMatrix(Mi),s&&(Mi.extractRotation(s.matrixWorld),_s.setFromRotationMatrix(Mi),this.quaternion.premultiply(_s.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Yt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Wc),ys.child=t,this.dispatchEvent(ys),ys.child=null):Yt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent($u),ol.child=t,this.dispatchEvent(ol),ol.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Mi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Mi.multiply(t.parent.matrixWorld)),t.applyMatrix4(Mi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Wc),ys.child=t,this.dispatchEvent(ys),ys.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ir,t,Zu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ir,Ju,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*s,r[13]+=i-r[1]*e-r[5]*i-r[9]*s,r[14]+=s-r[2]*e-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,f=l.length;c<f;c++){let x=l[c];r(t.shapes,x)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),f=a(t.images),x=a(t.shapes),h=a(t.skeletons),d=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),f.length>0&&(i.images=f),x.length>0&&(i.shapes=x),h.length>0&&(i.skeletons=h),d.length>0&&(i.animations=d),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){let l=[];for(let c in o){let f=o[c];delete f.metadata,l.push(f)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};ze.DEFAULT_UP=new Y(0,1,0);ze.DEFAULT_MATRIX_AUTO_UPDATE=!0;ze.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ci=class extends ze{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ku={type:"move"},Ns=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ci,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ci,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new Y,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new Y),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ci,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new Y,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new Y,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let M of t.hand.values()){let u=e.getJointPose(M,i),m=this._getHandJoint(c,M);u!==null&&(m.matrix.fromArray(u.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=u.radius),m.visible=u!==null}let f=c.joints["index-finger-tip"],x=c.joints["thumb-tip"],h=f.position.distanceTo(x.position),d=.02,g=.005;c.inputState.pinching&&h>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ku)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new ci;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},Xh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ni={h:0,s:0,l:0},Zr={h:0,s:0,l:0};function ll(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var ae=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=tn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,he.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=he.workingColorSpace){return this.r=t,this.g=e,this.b=i,he.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=he.workingColorSpace){if(t=Vu(t,1),e=ue(e,0,1),i=ue(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=ll(a,r,t+1/3),this.g=ll(a,r,t),this.b=ll(a,r,t-1/3)}return he.colorSpaceToWorking(this,s),this}setStyle(t,e=tn){function i(r){r!==void 0&&parseFloat(r)<1&&Xt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Xt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Xt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=tn){let i=Xh[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Xt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ai(t.r),this.g=Ai(t.g),this.b=Ai(t.b),this}copyLinearToSRGB(t){return this.r=Rs(t.r),this.g=Rs(t.g),this.b=Rs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=tn){return he.workingToColorSpace(mn.copy(this),t),Math.round(ue(mn.r*255,0,255))*65536+Math.round(ue(mn.g*255,0,255))*256+Math.round(ue(mn.b*255,0,255))}getHexString(t=tn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=he.workingColorSpace){he.workingToColorSpace(mn.copy(this),e);let i=mn.r,s=mn.g,r=mn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,f=(o+a)/2;if(o===a)l=0,c=0;else{let x=a-o;switch(c=f<=.5?x/(a+o):x/(2-a-o),a){case i:l=(s-r)/x+(s<r?6:0);break;case s:l=(r-i)/x+2;break;case r:l=(i-s)/x+4;break}l/=6}return t.h=l,t.s=c,t.l=f,t}getRGB(t,e=he.workingColorSpace){return he.workingToColorSpace(mn.copy(this),e),t.r=mn.r,t.g=mn.g,t.b=mn.b,t}getStyle(t=tn){he.workingToColorSpace(mn.copy(this),t);let e=mn.r,i=mn.g,s=mn.b;return t!==tn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Ni),this.setHSL(Ni.h+t,Ni.s+e,Ni.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Ni),t.getHSL(Zr);let i=nl(Ni.h,Zr.h,e),s=nl(Ni.s,Zr.s,e),r=nl(Ni.l,Zr.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},mn=new ae;ae.NAMES=Xh;var pr=class extends ze{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ei,this.environmentIntensity=1,this.environmentRotation=new Ei,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Yn=new Y,bi=new Y,cl=new Y,Si=new Y,vs=new Y,Ms=new Y,Xc=new Y,hl=new Y,ul=new Y,dl=new Y,fl=new ye,pl=new ye,ml=new ye,Bi=class n{constructor(t=new Y,e=new Y,i=new Y){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),Yn.subVectors(t,e),s.cross(Yn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){Yn.subVectors(s,e),bi.subVectors(i,e),cl.subVectors(t,e);let a=Yn.dot(Yn),o=Yn.dot(bi),l=Yn.dot(cl),c=bi.dot(bi),f=bi.dot(cl),x=a*c-o*o;if(x===0)return r.set(0,0,0),null;let h=1/x,d=(c*l-o*f)*h,g=(a*f-o*l)*h;return r.set(1-d-g,g,d)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Si)===null?!1:Si.x>=0&&Si.y>=0&&Si.x+Si.y<=1}static getInterpolation(t,e,i,s,r,a,o,l){return this.getBarycoord(t,e,i,s,Si)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Si.x),l.addScaledVector(a,Si.y),l.addScaledVector(o,Si.z),l)}static getInterpolatedAttribute(t,e,i,s,r,a){return fl.setScalar(0),pl.setScalar(0),ml.setScalar(0),fl.fromBufferAttribute(t,e),pl.fromBufferAttribute(t,i),ml.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(fl,r.x),a.addScaledVector(pl,r.y),a.addScaledVector(ml,r.z),a}static isFrontFacing(t,e,i,s){return Yn.subVectors(i,e),bi.subVectors(t,e),Yn.cross(bi).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Yn.subVectors(this.c,this.b),bi.subVectors(this.a,this.b),Yn.cross(bi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,a,o;vs.subVectors(s,i),Ms.subVectors(r,i),hl.subVectors(t,i);let l=vs.dot(hl),c=Ms.dot(hl);if(l<=0&&c<=0)return e.copy(i);ul.subVectors(t,s);let f=vs.dot(ul),x=Ms.dot(ul);if(f>=0&&x<=f)return e.copy(s);let h=l*x-f*c;if(h<=0&&l>=0&&f<=0)return a=l/(l-f),e.copy(i).addScaledVector(vs,a);dl.subVectors(t,r);let d=vs.dot(dl),g=Ms.dot(dl);if(g>=0&&d<=g)return e.copy(r);let M=d*c-l*g;if(M<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(i).addScaledVector(Ms,o);let u=f*g-d*x;if(u<=0&&x-f>=0&&d-g>=0)return Xc.subVectors(r,s),o=(x-f)/(x-f+(d-g)),e.copy(s).addScaledVector(Xc,o);let m=1/(u+M+h);return a=M*m,o=h*m,e.copy(i).addScaledVector(vs,a).addScaledVector(Ms,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Kn=class{constructor(t=new Y(1/0,1/0,1/0),e=new Y(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Zn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Zn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Zn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Zn):Zn.fromBufferAttribute(r,a),Zn.applyMatrix4(t.matrixWorld),this.expandByPoint(Zn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Jr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Jr.copy(i.boundingBox)),Jr.applyMatrix4(t.matrixWorld),this.union(Jr)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Zn),Zn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(sr),$r.subVectors(this.max,sr),bs.subVectors(t.a,sr),Ss.subVectors(t.b,sr),ws.subVectors(t.c,sr),Ui.subVectors(Ss,bs),Fi.subVectors(ws,Ss),Ki.subVectors(bs,ws);let e=[0,-Ui.z,Ui.y,0,-Fi.z,Fi.y,0,-Ki.z,Ki.y,Ui.z,0,-Ui.x,Fi.z,0,-Fi.x,Ki.z,0,-Ki.x,-Ui.y,Ui.x,0,-Fi.y,Fi.x,0,-Ki.y,Ki.x,0];return!gl(e,bs,Ss,ws,$r)||(e=[1,0,0,0,1,0,0,0,1],!gl(e,bs,Ss,ws,$r))?!1:(Kr.crossVectors(Ui,Fi),e=[Kr.x,Kr.y,Kr.z],gl(e,bs,Ss,ws,$r))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Zn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Zn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(wi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),wi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),wi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),wi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),wi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),wi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),wi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),wi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(wi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},wi=[new Y,new Y,new Y,new Y,new Y,new Y,new Y,new Y],Zn=new Y,Jr=new Kn,bs=new Y,Ss=new Y,ws=new Y,Ui=new Y,Fi=new Y,Ki=new Y,sr=new Y,$r=new Y,Kr=new Y,ji=new Y;function gl(n,t,e,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){ji.fromArray(n,r);let o=s.x*Math.abs(ji.x)+s.y*Math.abs(ji.y)+s.z*Math.abs(ji.z),l=t.dot(ji),c=e.dot(ji),f=i.dot(ji);if(Math.max(-Math.max(l,c,f),Math.min(l,c,f))>o)return!1}return!0}var $e=new Y,jr=new ce,ju=0,Be=class extends ui{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ju++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=kh,this.updateRanges=[],this.gpuType=Wn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)jr.fromBufferAttribute(this,e),jr.applyMatrix3(t),this.setXY(e,jr.x,jr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)$e.fromBufferAttribute(this,e),$e.applyMatrix3(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)$e.fromBufferAttribute(this,e),$e.applyMatrix4(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)$e.fromBufferAttribute(this,e),$e.applyNormalMatrix(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)$e.fromBufferAttribute(this,e),$e.transformDirection(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=nr(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=An(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=nr(e,this.array)),e}setX(t,e){return this.normalized&&(e=An(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=nr(e,this.array)),e}setY(t,e){return this.normalized&&(e=An(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=nr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=An(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=nr(e,this.array)),e}setW(t,e){return this.normalized&&(e=An(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=An(e,this.array),i=An(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=An(e,this.array),i=An(i,this.array),s=An(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=An(e,this.array),i=An(i,this.array),s=An(s,this.array),r=An(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}};var mr=class extends Be{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var gr=class extends Be{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Hn=class extends Be{constructor(t,e,i){super(new Float32Array(t),e,i)}},Qu=new Kn,rr=new Y,xl=new Y,di=class{constructor(t=new Y,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Qu.setFromPoints(t).getCenter(i);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;rr.subVectors(t,this.center);let e=rr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(rr,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(xl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(rr.copy(t.center).add(xl)),this.expandByPoint(rr.copy(t.center).sub(xl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},td=0,Gn=new Qt,_l=new ze,Ts=new Y,Un=new Kn,ar=new Kn,rn=new Y,ln=class n extends ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:td++}),this.uuid=Hs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(zu(t)?gr:mr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new $t().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Gn.makeRotationFromQuaternion(t),this.applyMatrix4(Gn),this}rotateX(t){return Gn.makeRotationX(t),this.applyMatrix4(Gn),this}rotateY(t){return Gn.makeRotationY(t),this.applyMatrix4(Gn),this}rotateZ(t){return Gn.makeRotationZ(t),this.applyMatrix4(Gn),this}translate(t,e,i){return Gn.makeTranslation(t,e,i),this.applyMatrix4(Gn),this}scale(t,e,i){return Gn.makeScale(t,e,i),this.applyMatrix4(Gn),this}lookAt(t){return _l.lookAt(t),_l.updateMatrix(),this.applyMatrix4(_l.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ts).negate(),this.translate(Ts.x,Ts.y,Ts.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Hn(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Xt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Kn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Yt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new Y(-1/0,-1/0,-1/0),new Y(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];Un.setFromBufferAttribute(r),this.morphTargetsRelative?(rn.addVectors(this.boundingBox.min,Un.min),this.boundingBox.expandByPoint(rn),rn.addVectors(this.boundingBox.max,Un.max),this.boundingBox.expandByPoint(rn)):(this.boundingBox.expandByPoint(Un.min),this.boundingBox.expandByPoint(Un.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Yt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new di);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Yt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new Y,1/0);return}if(t){let i=this.boundingSphere.center;if(Un.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];ar.setFromBufferAttribute(o),this.morphTargetsRelative?(rn.addVectors(Un.min,ar.min),Un.expandByPoint(rn),rn.addVectors(Un.max,ar.max),Un.expandByPoint(rn)):(Un.expandByPoint(ar.min),Un.expandByPoint(ar.max))}Un.getCenter(i);let s=0;for(let r=0,a=t.count;r<a;r++)rn.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(rn));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,f=o.count;c<f;c++)rn.fromBufferAttribute(o,c),l&&(Ts.fromBufferAttribute(t,c),rn.add(Ts)),s=Math.max(s,i.distanceToSquared(rn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Yt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Yt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Be(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[];for(let y=0;y<i.count;y++)o[y]=new Y,l[y]=new Y;let c=new Y,f=new Y,x=new Y,h=new ce,d=new ce,g=new ce,M=new Y,u=new Y;function m(y,T,L){c.fromBufferAttribute(i,y),f.fromBufferAttribute(i,T),x.fromBufferAttribute(i,L),h.fromBufferAttribute(r,y),d.fromBufferAttribute(r,T),g.fromBufferAttribute(r,L),f.sub(c),x.sub(c),d.sub(h),g.sub(h);let O=1/(d.x*g.y-g.x*d.y);isFinite(O)&&(M.copy(f).multiplyScalar(g.y).addScaledVector(x,-d.y).multiplyScalar(O),u.copy(x).multiplyScalar(d.x).addScaledVector(f,-g.x).multiplyScalar(O),o[y].add(M),o[T].add(M),o[L].add(M),l[y].add(u),l[T].add(u),l[L].add(u))}let A=this.groups;A.length===0&&(A=[{start:0,count:t.count}]);for(let y=0,T=A.length;y<T;++y){let L=A[y],O=L.start,U=L.count;for(let _=O,p=O+U;_<p;_+=3)m(t.getX(_+0),t.getX(_+1),t.getX(_+2))}let P=new Y,S=new Y,w=new Y,E=new Y;function C(y){w.fromBufferAttribute(s,y),E.copy(w);let T=o[y];P.copy(T),P.sub(w.multiplyScalar(w.dot(T))).normalize(),S.crossVectors(E,T);let O=S.dot(l[y])<0?-1:1;a.setXYZW(y,P.x,P.y,P.z,O)}for(let y=0,T=A.length;y<T;++y){let L=A[y],O=L.start,U=L.count;for(let _=O,p=O+U;_<p;_+=3)C(t.getX(_+0)),C(t.getX(_+1)),C(t.getX(_+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new Be(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let h=0,d=i.count;h<d;h++)i.setXYZ(h,0,0,0);let s=new Y,r=new Y,a=new Y,o=new Y,l=new Y,c=new Y,f=new Y,x=new Y;if(t)for(let h=0,d=t.count;h<d;h+=3){let g=t.getX(h+0),M=t.getX(h+1),u=t.getX(h+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,M),a.fromBufferAttribute(e,u),f.subVectors(a,r),x.subVectors(s,r),f.cross(x),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,M),c.fromBufferAttribute(i,u),o.add(f),l.add(f),c.add(f),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(M,l.x,l.y,l.z),i.setXYZ(u,c.x,c.y,c.z)}else for(let h=0,d=e.count;h<d;h+=3)s.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),a.fromBufferAttribute(e,h+2),f.subVectors(a,r),x.subVectors(s,r),f.cross(x),i.setXYZ(h+0,f.x,f.y,f.z),i.setXYZ(h+1,f.x,f.y,f.z),i.setXYZ(h+2,f.x,f.y,f.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)rn.fromBufferAttribute(t,e),rn.normalize(),t.setXYZ(e,rn.x,rn.y,rn.z)}toNonIndexed(){function t(o,l){let c=o.array,f=o.itemSize,x=o.normalized,h=new c.constructor(l.length*f),d=0,g=0;for(let M=0,u=l.length;M<u;M++){o.isInterleavedBufferAttribute?d=l[M]*o.data.stride+o.offset:d=l[M]*f;for(let m=0;m<f;m++)h[g++]=c[d++]}return new Be(h,f,x)}if(this.index===null)return Xt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,i);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let f=0,x=c.length;f<x;f++){let h=c[f],d=t(h,i);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],f=[];for(let x=0,h=c.length;x<h;x++){let d=c[x];f.push(d.toJSON(t.data))}f.length>0&&(s[l]=f,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let c in s){let f=s[c];this.setAttribute(c,f.clone(e))}let r=t.morphAttributes;for(let c in r){let f=[],x=r[c];for(let h=0,d=x.length;h<d;h++)f.push(x[h].clone(e));this.morphAttributes[c]=f}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,f=a.length;c<f;c++){let x=a[c];this.addGroup(x.start,x.count,x.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var yl=new Y,ed=new Y,nd=new $t,Jn=class{constructor(t=new Y(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=yl.subVectors(i,e).cross(ed.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let s=t.delta(yl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||nd.getNormalMatrix(t),s=this.coplanarPoint(yl).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},id=0,zi=class extends ui{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:id++}),this.uuid=Hs(),this.name="",this.type="Material",this.blending=ks,this.side=Xi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Bl,this.blendDst=zl,this.blendEquation=as,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ae(0,0,0),this.blendAlpha=0,this.depthFunc=Is,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Dh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=fa,this.stencilZFail=fa,this.stencilZPass=fa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Xt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Xt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new ae().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Jn().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new ce().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ce().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Ti=new Y,vl=new Y,Qr=new Y,ta=new Y,ns=class{constructor(t=new Y,e=new Y(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ti)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ti.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ti.copy(this.origin).addScaledVector(this.direction,e),Ti.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){vl.copy(t).add(e).multiplyScalar(.5),Qr.copy(e).sub(t).normalize(),ta.copy(this.origin).sub(vl);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Qr),o=ta.dot(this.direction),l=-ta.dot(Qr),c=ta.lengthSq(),f=Math.abs(1-a*a),x,h,d,g;if(f>0)if(x=a*l-o,h=a*o-l,g=r*f,x>=0)if(h>=-g)if(h<=g){let M=1/f;x*=M,h*=M,d=x*(x+a*h+2*o)+h*(a*x+h+2*l)+c}else h=r,x=Math.max(0,-(a*h+o)),d=-x*x+h*(h+2*l)+c;else h=-r,x=Math.max(0,-(a*h+o)),d=-x*x+h*(h+2*l)+c;else h<=-g?(x=Math.max(0,-(-a*r+o)),h=x>0?-r:Math.min(Math.max(-r,-l),r),d=-x*x+h*(h+2*l)+c):h<=g?(x=0,h=Math.min(Math.max(-r,-l),r),d=h*(h+2*l)+c):(x=Math.max(0,-(a*r+o)),h=x>0?r:Math.min(Math.max(-r,-l),r),d=-x*x+h*(h+2*l)+c);else h=a>0?-r:r,x=Math.max(0,-(a*h+o)),d=-x*x+h*(h+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,x),s&&s.copy(vl).addScaledVector(Qr,h),d}intersectSphere(t,e){if(t.radius<0)return null;Ti.subVectors(t.center,this.origin);let i=Ti.dot(this.direction),s=Ti.dot(Ti)-i*i,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,a,o,l,c=1/this.direction.x,f=1/this.direction.y,x=1/this.direction.z,h=this.origin;return c>=0?(i=(t.min.x-h.x)*c,s=(t.max.x-h.x)*c):(i=(t.max.x-h.x)*c,s=(t.min.x-h.x)*c),f>=0?(r=(t.min.y-h.y)*f,a=(t.max.y-h.y)*f):(r=(t.max.y-h.y)*f,a=(t.min.y-h.y)*f),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),x>=0?(o=(t.min.z-h.z)*x,l=(t.max.z-h.z)*x):(o=(t.max.z-h.z)*x,l=(t.min.z-h.z)*x),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Ti)!==null}intersectTriangle(t,e,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,f=o.z,x=t.x-a.x,h=t.y-a.y,d=t.z-a.z,g=e.x-a.x,M=e.y-a.y,u=e.z-a.z,m=i.x-a.x,A=i.y-a.y,P=i.z-a.z,S=Math.abs(l),w=Math.abs(c),E=Math.abs(f),C,y,T,L,O,U,_,p,N,z,B,J;if(S>=w&&S>=E?(T=l,U=x,N=g,J=m,l>=0?(C=c,y=f,L=h,O=d,_=M,p=u,z=A,B=P):(C=f,y=c,L=d,O=h,_=u,p=M,z=P,B=A)):w>=E?(T=c,U=h,N=M,J=A,c>=0?(C=f,y=l,L=d,O=x,_=u,p=g,z=P,B=m):(C=l,y=f,L=x,O=d,_=g,p=u,z=m,B=P)):(T=f,U=d,N=u,J=P,f>=0?(C=l,y=c,L=x,O=h,_=g,p=M,z=m,B=A):(C=c,y=l,L=h,O=x,_=M,p=g,z=A,B=m)),T===0)return null;let Z=C/T,tt=y/T,Q=1/T,ut=L-Z*U,ft=O-tt*U,Ht=_-Z*N,Ft=p-tt*N,Tt=z-Z*J,et=B-tt*J,at=Tt*Ft-et*Ht,Mt=ut*et-ft*Tt,Nt=Ht*ft-Ft*ut;if(s){if(at<0||Mt<0||Nt<0)return null}else if((at<0||Mt<0||Nt<0)&&(at>0||Mt>0||Nt>0))return null;let gt=at+Mt+Nt;if(gt===0)return null;let te=Q*(at*U+Mt*N+Nt*J);return(gt>0?te<0:te>0)?null:this.at(te/gt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ki=class extends zi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ei,this.combine=Ya,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},qc=new Qt,Qi=new ns,ea=new di,Yc=new Y,na=new Y,ia=new Y,sa=new Y,Ml=new Y,ra=new Y,Zc=new Y,aa=new Y,Ke=class extends ze{constructor(t=new ln,e=new ki){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){ra.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let f=o[l],x=r[l];f!==0&&(Ml.fromBufferAttribute(x,t),a?ra.addScaledVector(Ml,f):ra.addScaledVector(Ml.sub(e),f))}e.add(ra)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),ea.copy(i.boundingSphere),ea.applyMatrix4(r),Qi.copy(t.ray).recast(t.near),!(ea.containsPoint(Qi.origin)===!1&&(Qi.intersectSphere(ea,Yc)===null||Qi.origin.distanceToSquared(Yc)>(t.far-t.near)**2))&&(qc.copy(r).invert(),Qi.copy(t.ray).applyMatrix4(qc),!(i.boundingBox!==null&&Qi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Qi)))}_computeIntersections(t,e,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,f=r.attributes.uv1,x=r.attributes.normal,h=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,M=h.length;g<M;g++){let u=h[g],m=a[u.materialIndex],A=Math.max(u.start,d.start),P=Math.min(o.count,Math.min(u.start+u.count,d.start+d.count));for(let S=A,w=P;S<w;S+=3){let E=o.getX(S),C=o.getX(S+1),y=o.getX(S+2);s=oa(this,m,t,i,c,f,x,E,C,y),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=u.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),M=Math.min(o.count,d.start+d.count);for(let u=g,m=M;u<m;u+=3){let A=o.getX(u),P=o.getX(u+1),S=o.getX(u+2);s=oa(this,a,t,i,c,f,x,A,P,S),s&&(s.faceIndex=Math.floor(u/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,M=h.length;g<M;g++){let u=h[g],m=a[u.materialIndex],A=Math.max(u.start,d.start),P=Math.min(l.count,Math.min(u.start+u.count,d.start+d.count));for(let S=A,w=P;S<w;S+=3){let E=S,C=S+1,y=S+2;s=oa(this,m,t,i,c,f,x,E,C,y),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=u.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),M=Math.min(l.count,d.start+d.count);for(let u=g,m=M;u<m;u+=3){let A=u,P=u+1,S=u+2;s=oa(this,a,t,i,c,f,x,A,P,S),s&&(s.faceIndex=Math.floor(u/3),e.push(s))}}}};function sd(n,t,e,i,s,r,a,o){let l;if(t.side===dn?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,t.side===Xi,o),l===null)return null;aa.copy(o),aa.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(aa);return c<e.near||c>e.far?null:{distance:c,point:aa.clone(),object:n}}function oa(n,t,e,i,s,r,a,o,l,c){n.getVertexPosition(o,na),n.getVertexPosition(l,ia),n.getVertexPosition(c,sa);let f=sd(n,t,e,i,na,ia,sa,Zc);if(f){let x=new Y;Bi.getBarycoord(Zc,na,ia,sa,x),s&&(f.uv=Bi.getInterpolatedAttribute(s,o,l,c,x,new ce)),r&&(f.uv1=Bi.getInterpolatedAttribute(r,o,l,c,x,new ce)),a&&(f.normal=Bi.getInterpolatedAttribute(a,o,l,c,x,new Y),f.normal.dot(i.direction)>0&&f.normal.multiplyScalar(-1));let h={a:o,b:l,c,normal:new Y,materialIndex:0};Bi.getNormal(na,ia,sa,h.normal),f.face=h,f.barycoord=x}return f}var or=new ye,Jc=new ye,$c=new ye,rd=new ye,Kc=new Qt,la=new Y,bl=new di,jc=new Qt,Sl=new ns,xr=class extends Ke{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Al,this.bindMatrix=new Qt,this.bindMatrixInverse=new Qt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new Kn),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,la),this.boundingBox.expandByPoint(la)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new di),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,la),this.boundingSphere.expandByPoint(la)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let i=this.material,s=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),bl.copy(this.boundingSphere),bl.applyMatrix4(s),t.ray.intersectsSphere(bl)!==!1&&(jc.copy(s).invert(),Sl.copy(t.ray).applyMatrix4(jc),!(this.boundingBox!==null&&Sl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Sl)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new ye,e=this.geometry.attributes.skinWeight;for(let i=0,s=e.count;i<s;i++){t.fromBufferAttribute(e,i);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(i,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Al?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Rh?this.bindMatrixInverse.copy(this.bindMatrix).invert():Xt("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let i=this.skeleton,s=this.geometry;Jc.fromBufferAttribute(s.attributes.skinIndex,t),$c.fromBufferAttribute(s.attributes.skinWeight,t),e.isVector4?(or.copy(e),e.set(0,0,0,0)):(or.set(...e,1),e.set(0,0,0)),or.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=$c.getComponent(r);if(a!==0){let o=Jc.getComponent(r);Kc.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),e.addScaledVector(rd.copy(or).applyMatrix4(Kc),a)}}return e.isVector4&&(e.w=or.w),e.applyMatrix4(this.bindMatrixInverse)}},Ca=class extends ze{constructor(){super(),this.isBone=!0,this.type="Bone"}},_r=class extends on{constructor(t=null,e=1,i=1,s,r,a,o,l,c=an,f=an,x,h){super(null,a,o,l,c,f,s,r,x,h),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Qc=new Qt,ad=new Qt,yr=class n{constructor(t=[],e=[]){this.uuid=Hs(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Xt("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,s=this.bones.length;i<s;i++)this.boneInverses.push(new Qt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let i=new Qt;this.bones[t]&&i.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&i.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let t=this.bones,e=this.boneInverses,i=this.boneMatrices,s=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:ad;Qc.multiplyMatrices(o,e[r]),Qc.toArray(i,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new n(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let i=new _r(e,t,t,On,Wn);return i.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=i,this}getBoneByName(t){for(let e=0,i=this.bones.length;e<i;e++){let s=this.bones[e];if(s.name===t)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let i=0,s=t.bones.length;i<s;i++){let r=t.bones[i],a=e[r];a===void 0&&(Xt("Skeleton: No bone found with UUID:",r),a=new Ca),this.bones.push(a),this.boneInverses.push(new Qt().fromArray(t.boneInverses[i]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,i=this.boneInverses;for(let s=0,r=e.length;s<r;s++){let a=e[s];t.bones.push(a.uuid);let o=i[s];t.boneInverses.push(o.toArray())}return t}};var ts=new di,od=new ce(.5,.5),ca=new Y,Us=class{constructor(t=new Jn,e=new Jn,i=new Jn,s=new Jn,r=new Jn,a=new Jn){this.planes=[t,e,i,s,r,a]}set(t,e,i,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=$n,i=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],f=r[4],x=r[5],h=r[6],d=r[7],g=r[8],M=r[9],u=r[10],m=r[11],A=r[12],P=r[13],S=r[14],w=r[15];if(s[0].setComponents(c-a,d-f,m-g,w-A).normalize(),s[1].setComponents(c+a,d+f,m+g,w+A).normalize(),s[2].setComponents(c+o,d+x,m+M,w+P).normalize(),s[3].setComponents(c-o,d-x,m-M,w-P).normalize(),i)s[4].setComponents(l,h,u,S).normalize(),s[5].setComponents(c-l,d-h,m-u,w-S).normalize();else if(s[4].setComponents(c-l,d-h,m-u,w-S).normalize(),e===$n)s[5].setComponents(c+l,d+h,m+u,w+S).normalize();else if(e===Ps)s[5].setComponents(l,h,u,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ts.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ts.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ts)}intersectsSprite(t){ts.center.set(0,0,0);let e=od.distanceTo(t.center);return ts.radius=.7071067811865476+e,ts.applyMatrix4(t.matrixWorld),this.intersectsSphere(ts)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(ca.x=s.normal.x>0?t.max.x:t.min.x,ca.y=s.normal.y>0?t.max.y:t.min.y,ca.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ca)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var vr=class extends on{constructor(t=[],e=qi,i,s,r,a,o,l,c,f){super(t,e,i,s,r,a,o,l,c,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},is=class extends on{constructor(t,e,i,s,r,a,o,l,c){super(t,e,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Vi=class extends on{constructor(t,e,i=ti,s,r,a,o=an,l=an,c,f=hi,x=1){if(f!==hi&&f!==Yi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:t,height:e,depth:x};super(h,s,r,a,o,l,f,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ds(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Ra=class extends Vi{constructor(t,e=ti,i=qi,s,r,a=an,o=an,l,c=hi){let f={width:t,height:t,depth:1},x=[f,f,f,f,f,f];super(t,t,e,i,s,r,a,o,l,c),this.image=x,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Mr=class extends on{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Fs=class n extends ln{constructor(t=1,e=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],f=[],x=[],h=0,d=0;g("z","y","x",-1,-1,i,e,t,a,r,0),g("z","y","x",1,-1,i,e,-t,a,r,1),g("x","z","y",1,1,t,i,e,s,a,2),g("x","z","y",1,-1,t,i,-e,s,a,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Hn(c,3)),this.setAttribute("normal",new Hn(f,3)),this.setAttribute("uv",new Hn(x,2));function g(M,u,m,A,P,S,w,E,C,y,T){let L=S/C,O=w/y,U=S/2,_=w/2,p=E/2,N=C+1,z=y+1,B=0,J=0,Z=new Y;for(let tt=0;tt<z;tt++){let Q=tt*O-_;for(let ut=0;ut<N;ut++){let ft=ut*L-U;Z[M]=ft*A,Z[u]=Q*P,Z[m]=p,c.push(Z.x,Z.y,Z.z),Z[M]=0,Z[u]=0,Z[m]=E>0?1:-1,f.push(Z.x,Z.y,Z.z),x.push(ut/C),x.push(1-tt/y),B+=1}}for(let tt=0;tt<y;tt++)for(let Q=0;Q<C;Q++){let ut=h+Q+N*tt,ft=h+Q+N*(tt+1),Ht=h+(Q+1)+N*(tt+1),Ft=h+(Q+1)+N*tt;l.push(ut,ft,Ft),l.push(ft,Ht,Ft),J+=6}o.addGroup(d,J,T),d+=J,h+=B}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var br=class n extends ln{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(s),c=o+1,f=l+1,x=t/o,h=e/l,d=[],g=[],M=[],u=[];for(let m=0;m<f;m++){let A=m*h-a;for(let P=0;P<c;P++){let S=P*x-r;g.push(S,-A,0),M.push(0,0,1),u.push(P/o),u.push(1-m/l)}}for(let m=0;m<l;m++)for(let A=0;A<o;A++){let P=A+c*m,S=A+c*(m+1),w=A+1+c*(m+1),E=A+1+c*m;d.push(P,S,E),d.push(S,w,E)}this.setIndex(d),this.setAttribute("position",new Hn(g,3)),this.setAttribute("normal",new Hn(M,3)),this.setAttribute("uv",new Hn(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};function ls(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];if(th(s))s.isRenderTargetTexture?(Xt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(th(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][i]=r}else t[e][i]=s.slice();else t[e][i]=s}}return t}function gn(n){let t={};for(let e=0;e<n.length;e++){let i=ls(n[e]);for(let s in i)t[s]=i[s]}return t}function th(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function ld(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function ic(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:he.workingColorSpace}var qh={clone:ls,merge:gn},cd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,hd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,un=class extends zi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=cd,this.fragmentShader=hd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ls(t.uniforms),this.uniformsGroups=ld(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let s=t.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=e[s.value]||null;break;case"c":this.uniforms[i].value=new ae().setHex(s.value);break;case"v2":this.uniforms[i].value=new ce().fromArray(s.value);break;case"v3":this.uniforms[i].value=new Y().fromArray(s.value);break;case"v4":this.uniforms[i].value=new ye().fromArray(s.value);break;case"m3":this.uniforms[i].value=new $t().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Qt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Ia=class extends un{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Os=class extends zi{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=No,this.normalScale=new ce(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ei,this.combine=Ya,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Pa=class extends zi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ph,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},La=class extends zi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function As(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function wl(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var Gi=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=e[++i],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break n}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Da=class extends Gi{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Cl,endingEnd:Cl}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Rl:r=t,o=2*e-i;break;case Il:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Rl:a=t,l=2*i-e;break;case Il:a=1,l=i+s[1]-s[0];break;default:a=t-1,l=e}let c=(i-e)*.5,f=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-i),this._offsetPrev=r*f,this._offsetNext=a*f}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,f=this._offsetPrev,x=this._offsetNext,h=this._weightPrev,d=this._weightNext,g=(i-e)/(s-e),M=g*g,u=M*g,m=-h*u+2*h*M-h*g,A=(1+h)*u+(-1.5-2*h)*M+(-.5+h)*g+1,P=(-1-d)*u+(1.5+d)*M+.5*g,S=d*u-d*M;for(let w=0;w!==o;++w)r[w]=m*a[f+w]+A*a[c+w]+P*a[l+w]+S*a[x+w];return r}},Na=class extends Gi{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,f=(i-e)/(s-e),x=1-f;for(let h=0;h!==o;++h)r[h]=a[c+h]*x+a[l+h]*f;return r}},Ua=class extends Gi{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Fa=class extends Gi{interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,f=this.inTangents,x=this.outTangents;if(!f||!x){let g=(i-e)/(s-e),M=1-g;for(let u=0;u!==o;++u)r[u]=a[c+u]*M+a[l+u]*g;return r}let h=o*2,d=t-1;for(let g=0;g!==o;++g){let M=a[c+g],u=a[l+g],m=d*h+g*2,A=x[m],P=x[m+1],S=t*h+g*2,w=f[S],E=f[S+1],C=dd(i,e,A,w,s);r[g]=Yh(C,M,P,E,u)}return r}};function Yh(n,t,e,i,s){let r=1-n;return r*r*r*t+3*r*r*n*e+3*r*n*n*i+n*n*n*s}function ud(n,t,e,i,s){let r=1-n;return 3*r*r*(e-t)+6*r*n*(i-e)+3*n*n*(s-i)}function dd(n,t,e,i,s){let r=(n-t)/(s-t);for(let a=0;a<8;a++){let o=Yh(r,t,e,i,s)-n;if(Math.abs(o)<1e-10)break;let l=ud(r,t,e,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Fn=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=As(e,this.TimeBufferType),this.values=As(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:As(t.times,Array),values:As(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s),wl(t.settings)&&(i.settings={inTangents:As(t.settings.inTangents,Array),outTangents:As(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Ua(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Na(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Da(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Fa(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case lr:e=this.InterpolantFactoryMethodDiscrete;break;case Sa:e=this.InterpolantFactoryMethodLinear;break;case da:e=this.InterpolantFactoryMethodSmooth;break;case El:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Xt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return lr;case this.InterpolantFactoryMethodLinear:return Sa;case this.InterpolantFactoryMethodSmooth:return da;case this.InterpolantFactoryMethodBezier:return El}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t;wl(this.settings)&&(eh(this.settings.inTangents,t),eh(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Yt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(Yt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){Yt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Yt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&ku(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Yt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===da,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],f=t[o+1];if(c!==f&&(o!==1||c!==t[0]))if(s)l=!0;else{let x=o*i,h=x-i,d=x+i;for(let g=0;g!==i;++g){let M=e[x+g];if(M!==e[h+g]||M!==e[d+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let x=o*i,h=a*i;for(let d=0;d!==i;++d)e[h+d]=e[x+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,wl(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function eh(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]*=t}Fn.prototype.ValueTypeName="";Fn.prototype.TimeBufferType=Float32Array;Fn.prototype.ValueBufferType=Float32Array;Fn.prototype.DefaultInterpolation=Sa;var Hi=class extends Fn{constructor(t,e,i){super(t,e,i)}};Hi.prototype.ValueTypeName="bool";Hi.prototype.ValueBufferType=Array;Hi.prototype.DefaultInterpolation=lr;Hi.prototype.InterpolantFactoryMethodLinear=void 0;Hi.prototype.InterpolantFactoryMethodSmooth=void 0;var Oa=class extends Fn{constructor(t,e,i,s){super(t,e,i,s)}};Oa.prototype.ValueTypeName="color";var Ba=class extends Fn{constructor(t,e,i,s){super(t,e,i,s)}};Ba.prototype.ValueTypeName="number";var za=class extends Gi{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(s-e),c=t*o;for(let f=c+o;c!==f;c+=4)Ge.slerpFlat(r,0,a,c-o,a,c,l);return r}},Sr=class extends Fn{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new za(this.times,this.values,this.getValueSize(),t)}};Sr.prototype.ValueTypeName="quaternion";Sr.prototype.InterpolantFactoryMethodSmooth=void 0;var Wi=class extends Fn{constructor(t,e,i){super(t,e,i)}};Wi.prototype.ValueTypeName="string";Wi.prototype.ValueBufferType=Array;Wi.prototype.DefaultInterpolation=lr;Wi.prototype.InterpolantFactoryMethodLinear=void 0;Wi.prototype.InterpolantFactoryMethodSmooth=void 0;var ka=class extends Fn{constructor(t,e,i,s){super(t,e,i,s)}};ka.prototype.ValueTypeName="vector";var Va=class{constructor(t,e,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(f){o++,r===!1&&s.onStart!==void 0&&s.onStart(f,a,o),r=!0},this.itemEnd=function(f){a++,s.onProgress!==void 0&&s.onProgress(f,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(f){s.onError!==void 0&&s.onError(f)},this.resolveURL=function(f){return f=f.normalize("NFC"),l?l(f):f},this.setURLModifier=function(f){return l=f,this},this.addHandler=function(f,x){return c.push(f,x),this},this.removeHandler=function(f){let x=c.indexOf(f);return x!==-1&&c.splice(x,2),this},this.getHandler=function(f){for(let x=0,h=c.length;x<h;x+=2){let d=c[x],g=c[x+1];if(d.global&&(d.lastIndex=0),d.test(f))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Zh=new Va,Ga=class{constructor(t){this.manager=t!==void 0?t:Zh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Ga.DEFAULT_MATERIAL_NAME="__DEFAULT";var wr=class extends ze{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new ae(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Tr=class extends wr{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ze.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ae(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Tl=new Qt,nh=new Y,ih=new Y,Ha=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ce(512,512),this.mapType=Rn,this.map=null,this.mapPass=null,this.matrix=new Qt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Us,this._frameExtents=new ce(1,1),this._viewportCount=1,this._viewports=[new ye(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;nh.setFromMatrixPosition(t.matrixWorld),e.position.copy(nh),ih.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(ih),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,s){Tl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(Tl,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===Ps||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Tl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},ha=new Y,ua=new Ge,oi=new Y,ss=class extends ze{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Qt,this.projectionMatrix=new Qt,this.projectionMatrixInverse=new Qt,this.coordinateSystem=$n,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(ha,ua,oi),oi.x===1&&oi.y===1&&oi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ha,ua,oi.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(ha,ua,oi),oi.x===1&&oi.y===1&&oi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ha,ua,oi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Oi=new Y,sh=new ce,rh=new ce,En=class extends ss{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=wa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(el*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return wa*2*Math.atan(Math.tan(el*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Oi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Oi.x,Oi.y).multiplyScalar(-t/Oi.z),Oi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Oi.x,Oi.y).multiplyScalar(-t/Oi.z)}getViewSize(t,e){return this.getViewBounds(t,sh,rh),e.subVectors(rh,sh)}setViewOffset(t,e,i,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(el*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Bs=class extends ss{constructor(t=-1,e=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,a=i+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=f*this.view.offsetY,l=o-f*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Pl=class extends Ha{constructor(){super(new Bs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ar=class extends wr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ze.DEFAULT_UP),this.updateMatrix(),this.target=new ze,this.shadow=new Pl}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Es=-90,Cs=1,Wa=class extends ze{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new En(Es,Cs,t,e);s.layers=this.layers,this.add(s);let r=new En(Es,Cs,t,e);r.layers=this.layers,this.add(r);let a=new En(Es,Cs,t,e);a.layers=this.layers,this.add(a);let o=new En(Es,Cs,t,e);o.layers=this.layers,this.add(o);let l=new En(Es,Cs,t,e);l.layers=this.layers,this.add(l);let c=new En(Es,Cs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===$n)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ps)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,f]=this.children,x=t.getRenderTarget(),h=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let M=i.texture.generateMipmaps;i.texture.generateMipmaps=!1;let u=!1;t.isWebGLRenderer===!0?u=t.state.buffers.depth.getReversed():u=t.reversedDepthBuffer,t.setRenderTarget(i,0,s),u&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,s),u&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,s),u&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,s),u&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,s),u&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.generateMipmaps=M,t.setRenderTarget(i,5,s),u&&t.autoClear===!1&&t.clearDepth(),t.render(e,f),t.setRenderTarget(x,h,d),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},Xa=class extends En{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var sc="\\[\\]\\.:\\/",fd=new RegExp("["+sc+"]","g"),rc="[^"+sc+"]",pd="[^"+sc.replace("\\.","")+"]",md=/((?:WC+[\/:])*)/.source.replace("WC",rc),gd=/(WCOD+)?/.source.replace("WCOD",pd),xd=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",rc),_d=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",rc),yd=new RegExp("^"+md+gd+xd+_d+"$"),vd=["material","materials","bones","map"],Ll=class{constructor(t,e,i){let s=i||De.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},De=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(fd,"")}static parseTrackName(t){let e=yd.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);vd.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Xt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){Yt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Yt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Yt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let f=0;f<t.length;f++)if(t[f].name===c){c=f;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Yt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Yt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Yt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){Yt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;Yt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Yt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Yt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};De.Composite=Ll;De.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};De.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};De.prototype.GetterByBindingType=[De.prototype._getValue_direct,De.prototype._getValue_array,De.prototype._getValue_arrayElement,De.prototype._getValue_toArray];De.prototype.SetterByBindingTypeAndVersioning=[[De.prototype._setValue_direct,De.prototype._setValue_direct_setNeedsUpdate,De.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[De.prototype._setValue_array,De.prototype._setValue_array_setNeedsUpdate,De.prototype._setValue_array_setMatrixWorldNeedsUpdate],[De.prototype._setValue_arrayElement,De.prototype._setValue_arrayElement_setNeedsUpdate,De.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[De.prototype._setValue_fromArray,De.prototype._setValue_fromArray_setNeedsUpdate,De.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ag=new Float32Array(1);var uc=class uc{constructor(t,e,i,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=s,this}};uc.prototype.isMatrix2=!0;var Dl=uc;function ac(n,t,e,i){let s=Md(i);switch(e){case jl:return n*t;case tc:return n*t/s.components*s.byteLength;case to:return n*t/s.components*s.byteLength;case Zi:return n*t*2/s.components*s.byteLength;case eo:return n*t*2/s.components*s.byteLength;case Ql:return n*t*3/s.components*s.byteLength;case On:return n*t*4/s.components*s.byteLength;case no:return n*t*4/s.components*s.byteLength;case Rr:case Ir:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Pr:case Lr:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case so:case ao:return Math.max(n,16)*Math.max(t,8)/4;case io:case ro:return Math.max(n,8)*Math.max(t,8)/2;case oo:case lo:case ho:case uo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case co:case Dr:case fo:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case po:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case mo:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case go:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case xo:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case _o:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case yo:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case vo:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Mo:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case bo:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case So:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case wo:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case To:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case Ao:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case Eo:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case Co:case Ro:case Io:return Math.ceil(n/4)*Math.ceil(t/4)*16;case Po:case Lo:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Nr:case Do:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Md(n){switch(n){case Rn:case Zl:return{byteLength:1,components:1};case Vs:case Jl:case ei:return{byteLength:2,components:1};case ja:case Qa:return{byteLength:2,components:4};case ti:case Ka:case Wn:return{byteLength:4,components:1};case $l:case Kl:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Xt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function gu(){let n=null,t=!1,e=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&n!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function Sd(n){let t=new WeakMap;function e(o,l){let c=o.array,f=o.usage,x=c.byteLength,h=n.createBuffer();n.bindBuffer(l,h),n.bufferData(l,c,f),o.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:x}}function i(o,l,c){let f=l.array,x=l.updateRanges;if(n.bindBuffer(c,o),x.length===0)n.bufferSubData(c,0,f);else{x.sort((d,g)=>d.start-g.start);let h=0;for(let d=1;d<x.length;d++){let g=x[h],M=x[d];M.start<=g.start+g.count+1?g.count=Math.max(g.count,M.start+M.count-g.start):(++h,x[h]=M)}x.length=h+1;for(let d=0,g=x.length;d<g;d++){let M=x[d];n.bufferSubData(c,M.start*f.BYTES_PER_ELEMENT,f,M.start,M.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(n.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let f=t.get(o);(!f||f.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var wd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Td=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ad=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ed=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Cd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Rd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Id=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Pd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ld=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Dd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Nd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ud=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Fd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Od=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Bd=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,zd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,kd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Vd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Gd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Hd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Wd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Xd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,qd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Yd=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Zd=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Jd=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,$d=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Kd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,jd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Qd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,tf="gl_FragColor = linearToOutputTexel( gl_FragColor );",ef=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,nf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,sf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,rf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,af=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,of=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,lf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,cf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,hf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,uf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,df=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,ff=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,pf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,mf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,gf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,xf=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,_f=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,yf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,vf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Mf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,bf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Sf=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,wf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Tf=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Af=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ef=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Cf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Rf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,If=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Pf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Lf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Df=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Nf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Uf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ff=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Of=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Bf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,zf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,kf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Vf=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Gf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Wf=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Xf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Yf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Zf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Jf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,$f=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Kf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,jf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Qf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,tp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,ep=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,np=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ip=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,sp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,rp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ap=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,op=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,lp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,cp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,hp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,up=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,dp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,fp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,pp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,mp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,gp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,xp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,_p=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,yp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,vp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Mp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,bp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Sp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,wp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Tp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ap=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ep=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Cp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ip=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Pp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Lp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Dp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Np=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Up=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Fp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Op=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Bp=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,zp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,kp=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Gp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Wp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,qp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Yp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,$p=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qp=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,tm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,em=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,nm=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,im=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,se={alphahash_fragment:wd,alphahash_pars_fragment:Td,alphamap_fragment:Ad,alphamap_pars_fragment:Ed,alphatest_fragment:Cd,alphatest_pars_fragment:Rd,aomap_fragment:Id,aomap_pars_fragment:Pd,batching_pars_vertex:Ld,batching_vertex:Dd,begin_vertex:Nd,beginnormal_vertex:Ud,bsdfs:Fd,iridescence_fragment:Od,bumpmap_pars_fragment:Bd,clipping_planes_fragment:zd,clipping_planes_pars_fragment:kd,clipping_planes_pars_vertex:Vd,clipping_planes_vertex:Gd,color_fragment:Hd,color_pars_fragment:Wd,color_pars_vertex:Xd,color_vertex:qd,common:Yd,cube_uv_reflection_fragment:Zd,defaultnormal_vertex:Jd,displacementmap_pars_vertex:$d,displacementmap_vertex:Kd,emissivemap_fragment:jd,emissivemap_pars_fragment:Qd,colorspace_fragment:tf,colorspace_pars_fragment:ef,envmap_fragment:nf,envmap_common_pars_fragment:sf,envmap_pars_fragment:rf,envmap_pars_vertex:af,envmap_physical_pars_fragment:xf,envmap_vertex:of,fog_vertex:lf,fog_pars_vertex:cf,fog_fragment:hf,fog_pars_fragment:uf,gradientmap_pars_fragment:df,lightmap_pars_fragment:ff,lights_lambert_fragment:pf,lights_lambert_pars_fragment:mf,lights_pars_begin:gf,lights_toon_fragment:_f,lights_toon_pars_fragment:yf,lights_phong_fragment:vf,lights_phong_pars_fragment:Mf,lights_physical_fragment:bf,lights_physical_pars_fragment:Sf,lights_fragment_begin:wf,lights_fragment_maps:Tf,lights_fragment_end:Af,lightprobes_pars_fragment:Ef,logdepthbuf_fragment:Cf,logdepthbuf_pars_fragment:Rf,logdepthbuf_pars_vertex:If,logdepthbuf_vertex:Pf,map_fragment:Lf,map_pars_fragment:Df,map_particle_fragment:Nf,map_particle_pars_fragment:Uf,metalnessmap_fragment:Ff,metalnessmap_pars_fragment:Of,morphinstance_vertex:Bf,morphcolor_vertex:zf,morphnormal_vertex:kf,morphtarget_pars_vertex:Vf,morphtarget_vertex:Gf,normal_fragment_begin:Hf,normal_fragment_maps:Wf,normal_pars_fragment:Xf,normal_pars_vertex:qf,normal_vertex:Yf,normalmap_pars_fragment:Zf,clearcoat_normal_fragment_begin:Jf,clearcoat_normal_fragment_maps:$f,clearcoat_pars_fragment:Kf,iridescence_pars_fragment:jf,opaque_fragment:Qf,packing:tp,premultiplied_alpha_fragment:ep,project_vertex:np,dithering_fragment:ip,dithering_pars_fragment:sp,roughnessmap_fragment:rp,roughnessmap_pars_fragment:ap,shadowmap_pars_fragment:op,shadowmap_pars_vertex:lp,shadowmap_vertex:cp,shadowmask_pars_fragment:hp,skinbase_vertex:up,skinning_pars_vertex:dp,skinning_vertex:fp,skinnormal_vertex:pp,specularmap_fragment:mp,specularmap_pars_fragment:gp,tonemapping_fragment:xp,tonemapping_pars_fragment:_p,transmission_fragment:yp,transmission_pars_fragment:vp,uv_pars_fragment:Mp,uv_pars_vertex:bp,uv_vertex:Sp,worldpos_vertex:wp,background_vert:Tp,background_frag:Ap,backgroundCube_vert:Ep,backgroundCube_frag:Cp,cube_vert:Rp,cube_frag:Ip,depth_vert:Pp,depth_frag:Lp,distance_vert:Dp,distance_frag:Np,equirect_vert:Up,equirect_frag:Fp,linedashed_vert:Op,linedashed_frag:Bp,meshbasic_vert:zp,meshbasic_frag:kp,meshlambert_vert:Vp,meshlambert_frag:Gp,meshmatcap_vert:Hp,meshmatcap_frag:Wp,meshnormal_vert:Xp,meshnormal_frag:qp,meshphong_vert:Yp,meshphong_frag:Zp,meshphysical_vert:Jp,meshphysical_frag:$p,meshtoon_vert:Kp,meshtoon_frag:jp,points_vert:Qp,points_frag:tm,shadow_vert:em,shadow_frag:nm,sprite_vert:im,sprite_frag:sm},St={common:{diffuse:{value:new ae(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new $t},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new $t}},envmap:{envMap:{value:null},envMapRotation:{value:new $t},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new $t}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new $t}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new $t},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new $t},normalScale:{value:new ce(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new $t},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new $t}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new $t}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new $t}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ae(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new Y},probesMax:{value:new Y},probesResolution:{value:new Y}},points:{diffuse:{value:new ae(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0},uvTransform:{value:new $t}},sprite:{diffuse:{value:new ae(16777215)},opacity:{value:1},center:{value:new ce(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new $t},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0}}},gi={basic:{uniforms:gn([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.fog]),vertexShader:se.meshbasic_vert,fragmentShader:se.meshbasic_frag},lambert:{uniforms:gn([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new ae(0)},envMapIntensity:{value:1}}]),vertexShader:se.meshlambert_vert,fragmentShader:se.meshlambert_frag},phong:{uniforms:gn([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new ae(0)},specular:{value:new ae(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:se.meshphong_vert,fragmentShader:se.meshphong_frag},standard:{uniforms:gn([St.common,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.roughnessmap,St.metalnessmap,St.fog,St.lights,{emissive:{value:new ae(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:se.meshphysical_vert,fragmentShader:se.meshphysical_frag},toon:{uniforms:gn([St.common,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.gradientmap,St.fog,St.lights,{emissive:{value:new ae(0)}}]),vertexShader:se.meshtoon_vert,fragmentShader:se.meshtoon_frag},matcap:{uniforms:gn([St.common,St.bumpmap,St.normalmap,St.displacementmap,St.fog,{matcap:{value:null}}]),vertexShader:se.meshmatcap_vert,fragmentShader:se.meshmatcap_frag},points:{uniforms:gn([St.points,St.fog]),vertexShader:se.points_vert,fragmentShader:se.points_frag},dashed:{uniforms:gn([St.common,St.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:se.linedashed_vert,fragmentShader:se.linedashed_frag},depth:{uniforms:gn([St.common,St.displacementmap]),vertexShader:se.depth_vert,fragmentShader:se.depth_frag},normal:{uniforms:gn([St.common,St.bumpmap,St.normalmap,St.displacementmap,{opacity:{value:1}}]),vertexShader:se.meshnormal_vert,fragmentShader:se.meshnormal_frag},sprite:{uniforms:gn([St.sprite,St.fog]),vertexShader:se.sprite_vert,fragmentShader:se.sprite_frag},background:{uniforms:{uvTransform:{value:new $t},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:se.background_vert,fragmentShader:se.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new $t}},vertexShader:se.backgroundCube_vert,fragmentShader:se.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:se.cube_vert,fragmentShader:se.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:se.equirect_vert,fragmentShader:se.equirect_frag},distance:{uniforms:gn([St.common,St.displacementmap,{referencePosition:{value:new Y},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:se.distance_vert,fragmentShader:se.distance_frag},shadow:{uniforms:gn([St.lights,St.fog,{color:{value:new ae(0)},opacity:{value:1}}]),vertexShader:se.shadow_vert,fragmentShader:se.shadow_frag}};gi.physical={uniforms:gn([gi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new $t},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new $t},clearcoatNormalScale:{value:new ce(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new $t},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new $t},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new $t},sheen:{value:0},sheenColor:{value:new ae(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new $t},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new $t},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new $t},transmissionSamplerSize:{value:new ce},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new $t},attenuationDistance:{value:0},attenuationColor:{value:new ae(0)},specularColor:{value:new ae(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new $t},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new $t},anisotropyVector:{value:new ce},anisotropyMap:{value:null},anisotropyMapTransform:{value:new $t}}]),vertexShader:se.meshphysical_vert,fragmentShader:se.meshphysical_frag};var Oo={r:0,b:0,g:0},rm=new Qt,xu=new $t;xu.set(-1,0,0,0,1,0,0,0,1);function am(n,t,e,i,s,r){let a=new ae(0),o=s===!0?0:1,l,c,f=null,x=0,h=null;function d(A){let P=A.isScene===!0?A.background:null;if(P&&P.isTexture){let S=A.backgroundBlurriness>0;P=t.get(P,S)}return P}function g(A){let P=!1,S=d(A);S===null?u(a,o):S&&S.isColor&&(u(S,1),P=!0);let w=n.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(n.autoClear||P)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function M(A,P){let S=d(P);S&&(S.isCubeTexture||S.mapping===Er)?(c===void 0&&(c=new Ke(new Fs(1,1,1),new un({name:"BackgroundCubeMaterial",uniforms:ls(gi.backgroundCube.uniforms),vertexShader:gi.backgroundCube.vertexShader,fragmentShader:gi.backgroundCube.fragmentShader,side:dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,E,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=S,c.material.uniforms.backgroundBlurriness.value=P.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(rm.makeRotationFromEuler(P.backgroundRotation)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(xu),c.material.toneMapped=he.getTransfer(S.colorSpace)!==be,(f!==S||x!==S.version||h!==n.toneMapping)&&(c.material.needsUpdate=!0,f=S,x=S.version,h=n.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):S&&S.isTexture&&(l===void 0&&(l=new Ke(new br(2,2),new un({name:"BackgroundMaterial",uniforms:ls(gi.background.uniforms),vertexShader:gi.background.vertexShader,fragmentShader:gi.background.fragmentShader,side:Xi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=S,l.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,l.material.toneMapped=he.getTransfer(S.colorSpace)!==be,S.matrixAutoUpdate===!0&&S.updateMatrix(),l.material.uniforms.uvTransform.value.copy(S.matrix),(f!==S||x!==S.version||h!==n.toneMapping)&&(l.material.needsUpdate=!0,f=S,x=S.version,h=n.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function u(A,P){A.getRGB(Oo,ic(n)),e.buffers.color.setClear(Oo.r,Oo.g,Oo.b,P,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(A,P=1){a.set(A),o=P,u(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(A){o=A,u(a,o)},render:g,addToRenderList:M,dispose:m}}function om(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=h(null),r=s,a=!1;function o(O,U,_,p,N){let z=!1,B=x(O,p,_,U);r!==B&&(r=B,c(r.object)),z=d(O,p,_,N),z&&g(O,p,_,N),N!==null&&t.update(N,n.ELEMENT_ARRAY_BUFFER),(z||a)&&(a=!1,S(O,U,_,p),N!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function l(){return n.createVertexArray()}function c(O){return n.bindVertexArray(O)}function f(O){return n.deleteVertexArray(O)}function x(O,U,_,p){let N=p.wireframe===!0,z=i[U.id];z===void 0&&(z={},i[U.id]=z);let B=O.isInstancedMesh===!0?O.id:0,J=z[B];J===void 0&&(J={},z[B]=J);let Z=J[_.id];Z===void 0&&(Z={},J[_.id]=Z);let tt=Z[N];return tt===void 0&&(tt=h(l()),Z[N]=tt),tt}function h(O){let U=[],_=[],p=[];for(let N=0;N<e;N++)U[N]=0,_[N]=0,p[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:_,attributeDivisors:p,object:O,attributes:{},index:null}}function d(O,U,_,p){let N=r.attributes,z=U.attributes,B=0,J=_.getAttributes();for(let Z in J)if(J[Z].location>=0){let Q=N[Z],ut=z[Z];if(ut===void 0&&(Z==="instanceMatrix"&&O.instanceMatrix&&(ut=O.instanceMatrix),Z==="instanceColor"&&O.instanceColor&&(ut=O.instanceColor)),Q===void 0||Q.attribute!==ut||ut&&Q.data!==ut.data)return!0;B++}return r.attributesNum!==B||r.index!==p}function g(O,U,_,p){let N={},z=U.attributes,B=0,J=_.getAttributes();for(let Z in J)if(J[Z].location>=0){let Q=z[Z];Q===void 0&&(Z==="instanceMatrix"&&O.instanceMatrix&&(Q=O.instanceMatrix),Z==="instanceColor"&&O.instanceColor&&(Q=O.instanceColor));let ut={};ut.attribute=Q,Q&&Q.data&&(ut.data=Q.data),N[Z]=ut,B++}r.attributes=N,r.attributesNum=B,r.index=p}function M(){let O=r.newAttributes;for(let U=0,_=O.length;U<_;U++)O[U]=0}function u(O){m(O,0)}function m(O,U){let _=r.newAttributes,p=r.enabledAttributes,N=r.attributeDivisors;_[O]=1,p[O]===0&&(n.enableVertexAttribArray(O),p[O]=1),N[O]!==U&&(n.vertexAttribDivisor(O,U),N[O]=U)}function A(){let O=r.newAttributes,U=r.enabledAttributes;for(let _=0,p=U.length;_<p;_++)U[_]!==O[_]&&(n.disableVertexAttribArray(_),U[_]=0)}function P(O,U,_,p,N,z,B){B===!0?n.vertexAttribIPointer(O,U,_,N,z):n.vertexAttribPointer(O,U,_,p,N,z)}function S(O,U,_,p){M();let N=p.attributes,z=_.getAttributes(),B=U.defaultAttributeValues;for(let J in z){let Z=z[J];if(Z.location>=0){let tt=N[J];if(tt===void 0&&(J==="instanceMatrix"&&O.instanceMatrix&&(tt=O.instanceMatrix),J==="instanceColor"&&O.instanceColor&&(tt=O.instanceColor)),tt!==void 0){let Q=tt.normalized,ut=tt.itemSize,ft=t.get(tt);if(ft===void 0)continue;let Ht=ft.buffer,Ft=ft.type,Tt=ft.bytesPerElement,et=Ft===n.INT||Ft===n.UNSIGNED_INT||tt.gpuType===Ka;if(tt.isInterleavedBufferAttribute){let at=tt.data,Mt=at.stride,Nt=tt.offset;if(at.isInstancedInterleavedBuffer){for(let gt=0;gt<Z.locationSize;gt++)m(Z.location+gt,at.meshPerAttribute);O.isInstancedMesh!==!0&&p._maxInstanceCount===void 0&&(p._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let gt=0;gt<Z.locationSize;gt++)u(Z.location+gt);n.bindBuffer(n.ARRAY_BUFFER,Ht);for(let gt=0;gt<Z.locationSize;gt++)P(Z.location+gt,ut/Z.locationSize,Ft,Q,Mt*Tt,(Nt+ut/Z.locationSize*gt)*Tt,et)}else{if(tt.isInstancedBufferAttribute){for(let at=0;at<Z.locationSize;at++)m(Z.location+at,tt.meshPerAttribute);O.isInstancedMesh!==!0&&p._maxInstanceCount===void 0&&(p._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let at=0;at<Z.locationSize;at++)u(Z.location+at);n.bindBuffer(n.ARRAY_BUFFER,Ht);for(let at=0;at<Z.locationSize;at++)P(Z.location+at,ut/Z.locationSize,Ft,Q,ut*Tt,ut/Z.locationSize*at*Tt,et)}}else if(B!==void 0){let Q=B[J];if(Q!==void 0)switch(Q.length){case 2:n.vertexAttrib2fv(Z.location,Q);break;case 3:n.vertexAttrib3fv(Z.location,Q);break;case 4:n.vertexAttrib4fv(Z.location,Q);break;default:n.vertexAttrib1fv(Z.location,Q)}}}}A()}function w(){T();for(let O in i){let U=i[O];for(let _ in U){let p=U[_];for(let N in p){let z=p[N];for(let B in z)f(z[B].object),delete z[B];delete p[N]}}delete i[O]}}function E(O){if(i[O.id]===void 0)return;let U=i[O.id];for(let _ in U){let p=U[_];for(let N in p){let z=p[N];for(let B in z)f(z[B].object),delete z[B];delete p[N]}}delete i[O.id]}function C(O){for(let U in i){let _=i[U];for(let p in _){let N=_[p];if(N[O.id]===void 0)continue;let z=N[O.id];for(let B in z)f(z[B].object),delete z[B];delete N[O.id]}}}function y(O){for(let U in i){let _=i[U],p=O.isInstancedMesh===!0?O.id:0,N=_[p];if(N!==void 0){for(let z in N){let B=N[z];for(let J in B)f(B[J].object),delete B[J];delete N[z]}delete _[p],Object.keys(_).length===0&&delete i[U]}}}function T(){L(),a=!0,r!==s&&(r=s,c(r.object))}function L(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:T,resetDefaultState:L,dispose:w,releaseStatesOfGeometry:E,releaseStatesOfObject:y,releaseStatesOfProgram:C,initAttributes:M,enableAttribute:u,disableUnusedAttributes:A}}function lm(n,t,e){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,f){f!==0&&(n.drawArraysInstanced(i,l,c,f),e.update(c,i,f))}function o(l,c,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,f);let h=0;for(let d=0;d<f;d++)h+=c[d];e.update(h,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function cm(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let C=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(C){return!(C!==On&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){let y=C===ei&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(C!==Rn&&C!==Wn&&!y&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(C){if(C==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",f=l(c);f!==c&&(Xt("WebGLRenderer:",c,"not supported, using",f,"instead."),c=f);let x=e.logarithmicDepthBuffer===!0,h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&h===!1&&Xt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=n.getParameter(n.MAX_TEXTURE_SIZE),u=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),A=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),P=n.getParameter(n.MAX_VARYING_VECTORS),S=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),w=n.getParameter(n.MAX_SAMPLES),E=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:x,reversedDepthBuffer:h,maxTextures:d,maxVertexTextures:g,maxTextureSize:M,maxCubemapSize:u,maxAttributes:m,maxVertexUniforms:A,maxVaryings:P,maxFragmentUniforms:S,maxSamples:w,samples:E}}function hm(n){let t=this,e=null,i=0,s=!1,r=!1,a=new Jn,o=new $t,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(x,h){let d=x.length!==0||h||i!==0||s;return s=h,i=x.length,d},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(x,h){e=f(x,h,0)},this.setState=function(x,h,d){let g=x.clippingPlanes,M=x.clipIntersection,u=x.clipShadows,m=n.get(x);if(!s||g===null||g.length===0||r&&!u)r?f(null):c();else{let A=r?0:i,P=A*4,S=m.clippingState||null;l.value=S,S=f(g,h,P,d);for(let w=0;w!==P;++w)S[w]=e[w];m.clippingState=S,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=A}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function f(x,h,d,g){let M=x!==null?x.length:0,u=null;if(M!==0){if(u=l.value,g!==!0||u===null){let m=d+M*4,A=h.matrixWorldInverse;o.getNormalMatrix(A),(u===null||u.length<m)&&(u=new Float32Array(m));for(let P=0,S=d;P!==M;++P,S+=4)a.copy(x[P]).applyMatrix4(A,o),a.normal.toArray(u,S),u[S+3]=a.constant}l.value=u,l.needsUpdate=!0}return t.numPlanes=M,t.numIntersection=0,u}}var Xs=4,um=6,dm=20,fm=256,Ur=new Bs,Jh=new ae,dc=null,fc=0,pc=0,mc=!1,pm=new Y,cs=new Y,zo=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,i=.1,s=100,r={}){let{size:a=256,position:o=pm}=r;dc=this._renderer.getRenderTarget(),fc=this._renderer.getActiveCubeFace(),pc=this._renderer.getActiveMipmapLevel(),mc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,i,s,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=jh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Kh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(dc,fc,pc),this._renderer.xr.enabled=mc,t.scissorTest=!1,Ws(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===qi||t.mapping===os?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),dc=this._renderer.getRenderTarget(),fc=this._renderer.getActiveCubeFace(),pc=this._renderer.getActiveMipmapLevel(),mc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:hn,minFilter:hn,generateMipmaps:!1,type:ei,format:On,colorSpace:cr,depthBuffer:!1},s=$h(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=$h(t,e,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=mm(r)),this._blurMaterial=xm(r,t,e),this._ggxMaterial=gm(r,t,e)}return s}_compileMaterial(t){let e=new Ke(new ln,t);this._renderer.compile(e,Ur)}_sceneToCubeUV(t,e,i,s,r){let l=new En(90,1,e,i),c=[1,-1,1,1,1,1],f=[1,1,1,-1,-1,-1],x=this._renderer,h=x.autoClear,d=x.toneMapping;x.getClearColor(Jh),x.toneMapping=jn,x.autoClear=!1,x.state.buffers.depth.getReversed()&&(x.setRenderTarget(s),x.clearDepth(),x.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Ke(new Fs,new ki({name:"PMREM.Background",side:dn,depthWrite:!1,depthTest:!1})));let M=this._backgroundBox,u=M.material,m=!1,A=t.background;A?A.isColor&&(u.color.copy(A),t.background=null,m=!0):(u.color.copy(Jh),m=!0);for(let P=0;P<6;P++){let S=P%3;S===0?(l.up.set(0,c[P],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+f[P],r.y,r.z)):S===1?(l.up.set(0,0,c[P]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+f[P],r.z)):(l.up.set(0,c[P],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+f[P]));let w=this._cubeSize;Ws(s,S*w,P>2?w:0,w,w),x.setRenderTarget(s),m&&x.render(M,l),x.render(t,l)}x.toneMapping=d,x.autoClear=h,t.background=A}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===qi||t.mapping===os;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=jh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Kh());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Ws(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(a,Ur)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=i}_applyGGXFilter(t,e,i){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),f=e/(this._lodMeshes.length-1),x=Math.sqrt(c*c-f*f),h=c*1.25,d=x*h,{_lodMax:g}=this,M=this._sizeLods[i],u=3*M*(i>g-Xs?i-g+Xs:0),m=4*(this._cubeSize-M);l.envMap.value=t.texture,l.roughness.value=d,l.mipInt.value=g-e,Ws(r,u,m,3*M,2*M),s.setRenderTarget(r),s.render(o,Ur),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=g-i,Ws(t,u,m,3*M,2*M),s.setRenderTarget(t),s.render(o,Ur)}_blur(t,e,i,s){let r=this._pingPongRenderTarget,a=Math.min(s,Math.PI)/Math.SQRT2;this._blurPass(t,r,e,i,a),this._blurPass(r,t,i,i,a)}_blurPass(t,e,i,s,r){let a=this._renderer,o=this._blurMaterial,l=this._lodMeshes[s];l.material=o;let c=o.uniforms;c.envMap.value=t.texture,c.sigma.value=r,c.mipInt.value=this._lodMax-i;let f=this._sizeLods[s],x=3*f*(s>this._lodMax-Xs?s-this._lodMax+Xs:0),h=4*(this._cubeSize-f);Ws(e,x,h,3*f,2*f),a.setRenderTarget(e),a.render(l,Ur)}};function mm(n){let t=[],e=[],i=n,s=n-Xs+1+um;for(let r=0;r<s;r++){let a=Math.pow(2,i);t.push(a);let o=1/(a-2),l=-o,c=1+o,f=[l,l,c,l,c,c,l,l,c,c,l,c],x=6,h=6,d=3,g=new Float32Array(d*h*x),M=new Float32Array(d*h*x);for(let m=0;m<x;m++){let A=m%3*2/3-1,P=m>2?0:-1,S=[A,P,0,A+2/3,P,0,A+2/3,P+1,0,A,P,0,A+2/3,P+1,0,A,P+1,0];g.set(S,d*h*m);for(let w=0;w<h;w++){let E=f[w*2]*2-1,C=f[w*2+1]*2-1;m===0?cs.set(1,C,E):m===1?cs.set(-E,1,-C):m===2?cs.set(-E,C,1):m===3?cs.set(-1,C,-E):m===4?cs.set(-E,-1,C):cs.set(E,C,-1),cs.toArray(M,(m*h+w)*d)}}let u=new ln;u.setAttribute("position",new Be(g,d)),u.setAttribute("outputDirection",new Be(M,d)),e.push(new Ke(u,null)),i>Xs&&i--}return{lodMeshes:e,sizeLods:t}}function $h(n,t,e){let i=new Cn(n,t,e);return i.texture.mapping=Er,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Ws(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function gm(n,t,e){return new un({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:fm,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Go(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:pi,depthTest:!1,depthWrite:!1})}function xm(n,t,e){return new un({name:"SphericalGaussianBlur",defines:{SAMPLES:dm,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Go(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:pi,depthTest:!1,depthWrite:!1})}function Kh(){return new un({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Go(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:pi,depthTest:!1,depthWrite:!1})}function jh(){return new un({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Go(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:pi,depthTest:!1,depthWrite:!1})}function Go(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var ko=class extends Cn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new vr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Fs(5,5,5),r=new un({name:"CubemapFromEquirect",uniforms:ls(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:dn,blending:pi});r.uniforms.tEquirect.value=e;let a=new Ke(s,r),o=e.minFilter;return e.minFilter===Qn&&(e.minFilter=hn),new Wa(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,s);t.setRenderTarget(r)}};function _m(n){let t=new WeakMap,e=new WeakMap,i=null;function s(h,d=!1){return h==null?null:d?a(h):r(h)}function r(h){if(h&&h.isTexture){let d=h.mapping;if(d===Za||d===Ja)if(t.has(h)){let g=t.get(h).texture;return o(g,h.mapping)}else{let g=h.image;if(g&&g.height>0){let M=new ko(g.height);return M.fromEquirectangularTexture(n,h),t.set(h,M),h.addEventListener("dispose",c),o(M.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture){let d=h.mapping,g=d===Za||d===Ja,M=d===qi||d===os;if(g||M){let u=e.get(h),m=u!==void 0?u.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==m)return i===null&&(i=new zo(n)),u=g?i.fromEquirectangular(h,u):i.fromCubemap(h,u),u.texture.pmremVersion=h.pmremVersion,e.set(h,u),u.texture;if(u!==void 0)return u.texture;{let A=h.image;return g&&A&&A.height>0||M&&A&&l(A)?(i===null&&(i=new zo(n)),u=g?i.fromEquirectangular(h):i.fromCubemap(h),u.texture.pmremVersion=h.pmremVersion,e.set(h,u),h.addEventListener("dispose",f),u.texture):null}}}return h}function o(h,d){return d===Za?h.mapping=qi:d===Ja&&(h.mapping=os),h}function l(h){let d=0,g=6;for(let M=0;M<g;M++)h[M]!==void 0&&d++;return d===g}function c(h){let d=h.target;d.removeEventListener("dispose",c);let g=t.get(d);g!==void 0&&(t.delete(d),g.dispose())}function f(h){let d=h.target;d.removeEventListener("dispose",f);let g=e.get(d);g!==void 0&&(e.delete(d),g.dispose())}function x(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:x}}function ym(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s=n.getExtension(i);return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&es("WebGLRenderer: "+i+" extension not supported."),s}}}function vm(n,t,e,i){let s={},r=new WeakMap;function a(x){let h=x.target;h.index!==null&&t.remove(h.index);for(let g in h.attributes)t.remove(h.attributes[g]);h.removeEventListener("dispose",a),delete s[h.id];let d=r.get(h);d&&(t.remove(d),r.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,e.memory.geometries--}function o(x,h){return s[h.id]===!0||(h.addEventListener("dispose",a),s[h.id]=!0,e.memory.geometries++),h}function l(x){let h=x.attributes;for(let d in h)t.update(h[d],n.ARRAY_BUFFER)}function c(x){let h=[],d=x.index,g=x.attributes.position,M=0;if(g===void 0)return;if(d!==null){let A=d.array;M=d.version;for(let P=0,S=A.length;P<S;P+=3){let w=A[P+0],E=A[P+1],C=A[P+2];h.push(w,E,E,C,C,w)}}else{let A=g.array;M=g.version;for(let P=0,S=A.length/3-1;P<S;P+=3){let w=P+0,E=P+1,C=P+2;h.push(w,E,E,C,C,w)}}let u=new(g.count>=65535?gr:mr)(h,1);u.version=M;let m=r.get(x);m&&t.remove(m),r.set(x,u)}function f(x){let h=r.get(x);if(h){let d=x.index;d!==null&&h.version<d.version&&c(x)}else c(x);return r.get(x)}return{get:o,update:l,getWireframeAttribute:f}}function Mm(n,t,e){let i;function s(x){i=x}let r,a;function o(x){r=x.type,a=x.bytesPerElement}function l(x,h){n.drawElements(i,h,r,x*a),e.update(h,i,1)}function c(x,h,d){d!==0&&(n.drawElementsInstanced(i,h,r,x*a,d),e.update(h,i,d))}function f(x,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,h,0,r,x,0,d);let M=0;for(let u=0;u<d;u++)M+=h[u];e.update(M,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=f}function bm(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(r/3);break;case n.LINES:e.lines+=o*(r/2);break;case n.LINE_STRIP:e.lines+=o*(r-1);break;case n.LINE_LOOP:e.lines+=o*r;break;case n.POINTS:e.points+=o*r;break;default:Yt("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function Sm(n,t,e){let i=new WeakMap,s=new ye;function r(a,o,l){let c=a.morphTargetInfluences,f=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,x=f!==void 0?f.length:0,h=i.get(o);if(h===void 0||h.count!==x){let T=function(){C.dispose(),i.delete(o),o.removeEventListener("dispose",T)};h!==void 0&&h.texture.dispose();let d=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,M=o.morphAttributes.color!==void 0,u=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],A=o.morphAttributes.color||[],P=0;d===!0&&(P=1),g===!0&&(P=2),M===!0&&(P=3);let S=o.attributes.position.count*P,w=1;S>t.maxTextureSize&&(w=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize);let E=new Float32Array(S*w*4*x),C=new dr(E,S,w,x);C.type=Wn,C.needsUpdate=!0;let y=P*4;for(let L=0;L<x;L++){let O=u[L],U=m[L],_=A[L],p=S*w*4*L;for(let N=0;N<O.count;N++){let z=N*y;d===!0&&(s.fromBufferAttribute(O,N),E[p+z+0]=s.x,E[p+z+1]=s.y,E[p+z+2]=s.z,E[p+z+3]=0),g===!0&&(s.fromBufferAttribute(U,N),E[p+z+4]=s.x,E[p+z+5]=s.y,E[p+z+6]=s.z,E[p+z+7]=0),M===!0&&(s.fromBufferAttribute(_,N),E[p+z+8]=s.x,E[p+z+9]=s.y,E[p+z+10]=s.z,E[p+z+11]=_.itemSize===4?s.w:1)}}h={count:x,texture:C,size:new ce(S,w)},i.set(o,h),o.addEventListener("dispose",T)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let d=0;for(let M=0;M<c.length;M++)d+=c[M];let g=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:r}}function wm(n,t,e,i,s){let r=new WeakMap;function a(c){let f=s.render.frame,x=c.geometry,h=t.get(c,x);if(r.get(h)!==f&&(t.update(h),r.set(h,f)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==f&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,f))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==f&&(d.update(),r.set(d,f))}return h}function o(){r=new WeakMap}function l(c){let f=c.target;f.removeEventListener("dispose",l),i.releaseStatesOfObject(f),e.remove(f.instanceMatrix),f.instanceColor!==null&&e.remove(f.instanceColor)}return{update:a,dispose:o}}var Tm={[kl]:"LINEAR_TONE_MAPPING",[Vl]:"REINHARD_TONE_MAPPING",[Gl]:"CINEON_TONE_MAPPING",[Hl]:"ACES_FILMIC_TONE_MAPPING",[Xl]:"AGX_TONE_MAPPING",[ql]:"NEUTRAL_TONE_MAPPING",[Wl]:"CUSTOM_TONE_MAPPING"};function Am(n,t,e,i,s,r){let a=new Cn(t,e,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=new ln;c.setAttribute("position",new Hn([-1,3,0,-1,-1,0,3,-1,0],3)),c.setAttribute("uv",new Hn([0,2,0,0,2,0],2));let f=new Ia({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),x=new Ke(c,f),h=new Bs(-1,1,1,-1,0,1),d=null,g=null,M=!1,u,m=null,A=[],P=!1;this.setSize=function(S,w){a.setSize(S,w),o!==null&&o.setSize(S,w),l!==null&&l.setSize(S,w);for(let E=0;E<A.length;E++){let C=A[E];C.setSize&&C.setSize(S,w)}},this.setEffects=function(S){A=S,P=A.length>0&&A[0].isRenderPass===!0;let w=a.width,E=a.height;A.length>0&&o===null&&(o=new Cn(w,E,{type:ei,depthBuffer:!1,stencilBuffer:!1}),l=new Cn(w,E,{type:ei,depthBuffer:!1,stencilBuffer:!1}));for(let C=0;C<A.length;C++){let y=A[C];y.setSize&&y.setSize(w,E)}},this.begin=function(S,w){if(M||S.toneMapping===jn&&A.length===0)return!1;if(m=w,w!==null){let E=w.width,C=w.height;(a.width!==E||a.height!==C)&&this.setSize(E,C)}return P===!1&&S.setRenderTarget(a),u=S.toneMapping,S.toneMapping=jn,!0},this.hasRenderPass=function(){return P},this.end=function(S,w){S.toneMapping=u,M=!0;let E=a,C=o;for(let y=0;y<A.length;y++){let T=A[y];T.enabled!==!1&&(T.render(S,C,E,w),T.needsSwap!==!1&&(E=C,C=C===o?l:o))}if(d!==S.outputColorSpace||g!==S.toneMapping){d=S.outputColorSpace,g=S.toneMapping,f.defines={},he.getTransfer(d)===be&&(f.defines.SRGB_TRANSFER="");let y=Tm[g];y&&(f.defines[y]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=E.texture,S.setRenderTarget(m),S.render(x,h),m=null,M=!1},this.isCompositing=function(){return M},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c.dispose(),f.dispose()}}var _u=new on,_c=new Vi(1,1),yu=new dr,vu=new Ea,Mu=new vr,Qh=[],tu=[],eu=new Float32Array(16),nu=new Float32Array(9),iu=new Float32Array(4);function Ys(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=Qh[s];if(r===void 0&&(r=new Float32Array(s),Qh[s]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(r,o)}return r}function en(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function nn(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Ho(n,t){let e=tu[t];e===void 0&&(e=new Int32Array(t),tu[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function Em(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function Cm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(en(e,t))return;n.uniform2fv(this.addr,t),nn(e,t)}}function Rm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(en(e,t))return;n.uniform3fv(this.addr,t),nn(e,t)}}function Im(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(en(e,t))return;n.uniform4fv(this.addr,t),nn(e,t)}}function Pm(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(en(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),nn(e,t)}else{if(en(e,i))return;iu.set(i),n.uniformMatrix2fv(this.addr,!1,iu),nn(e,i)}}function Lm(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(en(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),nn(e,t)}else{if(en(e,i))return;nu.set(i),n.uniformMatrix3fv(this.addr,!1,nu),nn(e,i)}}function Dm(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(en(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),nn(e,t)}else{if(en(e,i))return;eu.set(i),n.uniformMatrix4fv(this.addr,!1,eu),nn(e,i)}}function Nm(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function Um(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(en(e,t))return;n.uniform2iv(this.addr,t),nn(e,t)}}function Fm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(en(e,t))return;n.uniform3iv(this.addr,t),nn(e,t)}}function Om(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(en(e,t))return;n.uniform4iv(this.addr,t),nn(e,t)}}function Bm(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function zm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(en(e,t))return;n.uniform2uiv(this.addr,t),nn(e,t)}}function km(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(en(e,t))return;n.uniform3uiv(this.addr,t),nn(e,t)}}function Vm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(en(e,t))return;n.uniform4uiv(this.addr,t),nn(e,t)}}function Gm(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(_c.compareFunction=e.isReversedDepthBuffer()?Fo:Uo,r=_c):r=_u,e.setTexture2D(t||r,s)}function Hm(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||vu,s)}function Wm(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||Mu,s)}function Xm(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||yu,s)}function qm(n){switch(n){case 5126:return Em;case 35664:return Cm;case 35665:return Rm;case 35666:return Im;case 35674:return Pm;case 35675:return Lm;case 35676:return Dm;case 5124:case 35670:return Nm;case 35667:case 35671:return Um;case 35668:case 35672:return Fm;case 35669:case 35673:return Om;case 5125:return Bm;case 36294:return zm;case 36295:return km;case 36296:return Vm;case 35678:case 36198:case 36298:case 36306:case 35682:return Gm;case 35679:case 36299:case 36307:return Hm;case 35680:case 36300:case 36308:case 36293:return Wm;case 36289:case 36303:case 36311:case 36292:return Xm}}function Ym(n,t){n.uniform1fv(this.addr,t)}function Zm(n,t){let e=Ys(t,this.size,2);n.uniform2fv(this.addr,e)}function Jm(n,t){let e=Ys(t,this.size,3);n.uniform3fv(this.addr,e)}function $m(n,t){let e=Ys(t,this.size,4);n.uniform4fv(this.addr,e)}function Km(n,t){let e=Ys(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function jm(n,t){let e=Ys(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Qm(n,t){let e=Ys(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function t0(n,t){n.uniform1iv(this.addr,t)}function e0(n,t){n.uniform2iv(this.addr,t)}function n0(n,t){n.uniform3iv(this.addr,t)}function i0(n,t){n.uniform4iv(this.addr,t)}function s0(n,t){n.uniform1uiv(this.addr,t)}function r0(n,t){n.uniform2uiv(this.addr,t)}function a0(n,t){n.uniform3uiv(this.addr,t)}function o0(n,t){n.uniform4uiv(this.addr,t)}function l0(n,t,e){let i=this.cache,s=t.length,r=Ho(e,s);en(i,r)||(n.uniform1iv(this.addr,r),nn(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=_c:a=_u;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function c0(n,t,e){let i=this.cache,s=t.length,r=Ho(e,s);en(i,r)||(n.uniform1iv(this.addr,r),nn(i,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||vu,r[a])}function h0(n,t,e){let i=this.cache,s=t.length,r=Ho(e,s);en(i,r)||(n.uniform1iv(this.addr,r),nn(i,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||Mu,r[a])}function u0(n,t,e){let i=this.cache,s=t.length,r=Ho(e,s);en(i,r)||(n.uniform1iv(this.addr,r),nn(i,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||yu,r[a])}function d0(n){switch(n){case 5126:return Ym;case 35664:return Zm;case 35665:return Jm;case 35666:return $m;case 35674:return Km;case 35675:return jm;case 35676:return Qm;case 5124:case 35670:return t0;case 35667:case 35671:return e0;case 35668:case 35672:return n0;case 35669:case 35673:return i0;case 5125:return s0;case 36294:return r0;case 36295:return a0;case 36296:return o0;case 35678:case 36198:case 36298:case 36306:case 35682:return l0;case 35679:case 36299:case 36307:return c0;case 35680:case 36300:case 36308:case 36293:return h0;case 36289:case 36303:case 36311:case 36292:return u0}}var yc=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=qm(e.type)}},vc=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=d0(e.type)}},Mc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],i)}}},gc=/(\w+)(\])?(\[|\.)?/g;function su(n,t){n.seq.push(t),n.map[t.id]=t}function f0(n,t,e){let i=n.name,s=i.length;for(gc.lastIndex=0;;){let r=gc.exec(i),a=gc.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){su(e,c===void 0?new yc(o,n,t):new vc(o,n,t));break}else{let x=e.map[o];x===void 0&&(x=new Mc(o),su(e,x)),e=x}}}var qs=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);f0(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&i.push(a)}return i}};function ru(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var p0=37297,m0=0;function g0(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var au=new $t;function x0(n){he._getMatrix(au,he.workingColorSpace,n);let t=`mat3( ${au.elements.map(e=>e.toFixed(4))} )`;switch(he.getTransfer(n)){case hr:return[t,"LinearTransferOETF"];case be:return[t,"sRGBTransferOETF"];default:return Xt("WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function ou(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+g0(n.getShaderSource(t),o)}else return r}function _0(n,t){let e=x0(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}var y0={[kl]:"Linear",[Vl]:"Reinhard",[Gl]:"Cineon",[Hl]:"ACESFilmic",[Xl]:"AgX",[ql]:"Neutral",[Wl]:"Custom"};function v0(n,t){let e=y0[t];return e===void 0?(Xt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Bo=new Y;function M0(){he.getLuminanceCoefficients(Bo);let n=Bo.x.toFixed(4),t=Bo.y.toFixed(4),e=Bo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function b0(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Or).join(`
`)}function S0(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function w0(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function Or(n){return n!==""}function lu(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function cu(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var T0=/^[ \t]*#include +<([\w\d./]+)>/gm;function bc(n){return n.replace(T0,E0)}var A0=new Map;function E0(n,t){let e=se[t];if(e===void 0){let i=A0.get(t);if(i!==void 0)e=se[i],Xt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">")}return bc(e)}var C0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function hu(n){return n.replace(C0,R0)}function R0(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function uu(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var I0={[rs]:"SHADOWMAP_TYPE_PCF",[zs]:"SHADOWMAP_TYPE_VSM"};function P0(n){return I0[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var L0={[qi]:"ENVMAP_TYPE_CUBE",[os]:"ENVMAP_TYPE_CUBE",[Er]:"ENVMAP_TYPE_CUBE_UV"};function D0(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":L0[n.envMapMode]||"ENVMAP_TYPE_CUBE"}var N0={[os]:"ENVMAP_MODE_REFRACTION"};function U0(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":N0[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var F0={[Ya]:"ENVMAP_BLENDING_MULTIPLY",[Eh]:"ENVMAP_BLENDING_MIX",[Ch]:"ENVMAP_BLENDING_ADD"};function O0(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":F0[n.combine]||"ENVMAP_BLENDING_NONE"}function B0(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function z0(n,t,e,i){let s=n.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=P0(e),c=D0(e),f=U0(e),x=O0(e),h=B0(e),d=b0(e),g=S0(r),M=s.createProgram(),u,m,A=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(u=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Or).join(`
`),u.length>0&&(u+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Or).join(`
`),m.length>0&&(m+=`
`)):(u=[uu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+f:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Or).join(`
`),m=[uu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+f:"",e.envMap?"#define "+x:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==jn?"#define TONE_MAPPING":"",e.toneMapping!==jn?se.tonemapping_pars_fragment:"",e.toneMapping!==jn?v0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",se.colorspace_pars_fragment,_0("linearToOutputTexel",e.outputColorSpace),M0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Or).join(`
`)),a=bc(a),a=lu(a,e),a=cu(a,e),o=bc(o),o=lu(o,e),o=cu(o,e),a=hu(a),o=hu(o),e.isRawShaderMaterial!==!0&&(A=`#version 300 es
`,u=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+u,m=["#define varying in",e.glslVersion===ec?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ec?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let P=A+u+a,S=A+m+o,w=ru(s,s.VERTEX_SHADER,P),E=ru(s,s.FRAGMENT_SHADER,S);s.attachShader(M,w),s.attachShader(M,E),e.index0AttributeName!==void 0?s.bindAttribLocation(M,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(M,0,"position"),s.linkProgram(M);function C(O){if(n.debug.checkShaderErrors){let U=s.getProgramInfoLog(M)||"",_=s.getShaderInfoLog(w)||"",p=s.getShaderInfoLog(E)||"",N=U.trim(),z=_.trim(),B=p.trim(),J=!0,Z=!0;if(s.getProgramParameter(M,s.LINK_STATUS)===!1)if(J=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,M,w,E);else{let tt=ou(s,w,"vertex"),Q=ou(s,E,"fragment");Yt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(M,s.VALIDATE_STATUS)+`

Material Name: `+O.name+`
Material Type: `+O.type+`

Program Info Log: `+N+`
`+tt+`
`+Q)}else N!==""?Xt("WebGLProgram: Program Info Log:",N):(z===""||B==="")&&(Z=!1);Z&&(O.diagnostics={runnable:J,programLog:N,vertexShader:{log:z,prefix:u},fragmentShader:{log:B,prefix:m}})}s.deleteShader(w),s.deleteShader(E),y=new qs(s,M),T=w0(s,M)}let y;this.getUniforms=function(){return y===void 0&&C(this),y};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let L=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=s.getProgramParameter(M,p0)),L},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(M),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=m0++,this.cacheKey=t,this.usedTimes=1,this.program=M,this.vertexShader=w,this.fragmentShader=E,this}var k0=0,Sc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new wc(t),e.set(t,i)),i}},wc=class{constructor(t){this.id=k0++,this.code=t,this.usedTimes=0}};function V0(n){return n===Zi||n===Dr||n===Nr}function G0(n,t,e,i,s,r){let a=new fr,o=new Sc,l=new Set,c=[],f=new Map,x=i.logarithmicDepthBuffer,h=i.precision,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(y){return l.add(y),y===0?"uv":`uv${y}`}function M(y,T,L,O,U,_){let p=O.fog,N=U.geometry,z=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?O.environment:null,B=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,J=t.get(y.envMap||z,B),Z=J&&J.mapping===Er?J.image.height:null,tt=d[y.type];y.precision!==null&&(h=i.getMaxPrecision(y.precision),h!==y.precision&&Xt("WebGLProgram.getParameters:",y.precision,"not supported, using",h,"instead."));let Q=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,ut=Q!==void 0?Q.length:0,ft=0;N.morphAttributes.position!==void 0&&(ft=1),N.morphAttributes.normal!==void 0&&(ft=2),N.morphAttributes.color!==void 0&&(ft=3);let Ht,Ft,Tt,et;if(tt){let pe=gi[tt];Ht=pe.vertexShader,Ft=pe.fragmentShader}else{Ht=y.vertexShader,Ft=y.fragmentShader;let pe=o.getVertexShaderStage(y),me=o.getFragmentShaderStage(y);o.update(y,pe,me),Tt=pe.id,et=me.id}let at=n.getRenderTarget(),Mt=n.state.buffers.depth.getReversed(),Nt=U.isInstancedMesh===!0,gt=U.isBatchedMesh===!0,te=!!y.map,Xe=!!y.matcap,re=!!J,le=!!y.aoMap,fe=!!y.lightMap,Jt=!!y.bumpMap&&y.wireframe===!1,Me=!!y.normalMap,Ze=!!y.displacementMap,sn=!!y.emissiveMap,Re=!!y.metalnessMap,Fe=!!y.roughnessMap,W=y.anisotropy>0,je=y.clearcoat>0,de=y.dispersion>0,I=y.retroreflectivity>0,v=y.iridescence>0,q=y.sheen>0,j=y.transmission>0,it=W&&!!y.anisotropyMap,ht=je&&!!y.clearcoatMap,pt=je&&!!y.clearcoatNormalMap,st=je&&!!y.clearcoatRoughnessMap,ot=v&&!!y.iridescenceMap,vt=v&&!!y.iridescenceThicknessMap,At=q&&!!y.sheenColorMap,_t=q&&!!y.sheenRoughnessMap,mt=!!y.specularMap,Ot=!!y.specularColorMap,Vt=!!y.specularIntensityMap,qt=j&&!!y.transmissionMap,k=j&&!!y.thicknessMap,dt=!!y.gradientMap,rt=!!y.alphaMap,yt=y.alphaTest>0,bt=!!y.alphaHash,lt=!!y.extensions,Bt=jn;y.toneMapped&&(at===null||at.isXRRenderTarget===!0)&&(Bt=n.toneMapping);let Et={shaderID:tt,shaderType:y.type,shaderName:y.name,vertexShader:Ht,fragmentShader:Ft,defines:y.defines,customVertexShaderID:Tt,customFragmentShaderID:et,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:h,batching:gt,batchingColor:gt&&U._colorsTexture!==null,instancing:Nt,instancingColor:Nt&&U.instanceColor!==null,instancingMorph:Nt&&U.morphTexture!==null,outputColorSpace:at===null?n.outputColorSpace:at.isXRRenderTarget===!0?at.texture.colorSpace:he.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:te,matcap:Xe,envMap:re,envMapMode:re&&J.mapping,envMapCubeUVHeight:Z,aoMap:le,lightMap:fe,bumpMap:Jt,normalMap:Me,displacementMap:Ze,emissiveMap:sn,normalMapObjectSpace:Me&&y.normalMapType===Lh,normalMapTangentSpace:Me&&y.normalMapType===No,packedNormalMap:Me&&y.normalMapType===No&&V0(y.normalMap.format),metalnessMap:Re,roughnessMap:Fe,anisotropy:W,anisotropyMap:it,clearcoat:je,clearcoatMap:ht,clearcoatNormalMap:pt,clearcoatRoughnessMap:st,dispersion:de,retroreflection:I,iridescence:v,iridescenceMap:ot,iridescenceThicknessMap:vt,sheen:q,sheenColorMap:At,sheenRoughnessMap:_t,specularMap:mt,specularColorMap:Ot,specularIntensityMap:Vt,transmission:j,transmissionMap:qt,thicknessMap:k,gradientMap:dt,opaque:y.transparent===!1&&y.blending===ks&&y.alphaToCoverage===!1,alphaMap:rt,alphaTest:yt,alphaHash:bt,combine:y.combine,mapUv:te&&g(y.map.channel),aoMapUv:le&&g(y.aoMap.channel),lightMapUv:fe&&g(y.lightMap.channel),bumpMapUv:Jt&&g(y.bumpMap.channel),normalMapUv:Me&&g(y.normalMap.channel),displacementMapUv:Ze&&g(y.displacementMap.channel),emissiveMapUv:sn&&g(y.emissiveMap.channel),metalnessMapUv:Re&&g(y.metalnessMap.channel),roughnessMapUv:Fe&&g(y.roughnessMap.channel),anisotropyMapUv:it&&g(y.anisotropyMap.channel),clearcoatMapUv:ht&&g(y.clearcoatMap.channel),clearcoatNormalMapUv:pt&&g(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:st&&g(y.clearcoatRoughnessMap.channel),iridescenceMapUv:ot&&g(y.iridescenceMap.channel),iridescenceThicknessMapUv:vt&&g(y.iridescenceThicknessMap.channel),sheenColorMapUv:At&&g(y.sheenColorMap.channel),sheenRoughnessMapUv:_t&&g(y.sheenRoughnessMap.channel),specularMapUv:mt&&g(y.specularMap.channel),specularColorMapUv:Ot&&g(y.specularColorMap.channel),specularIntensityMapUv:Vt&&g(y.specularIntensityMap.channel),transmissionMapUv:qt&&g(y.transmissionMap.channel),thicknessMapUv:k&&g(y.thicknessMap.channel),alphaMapUv:rt&&g(y.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Me||W),vertexNormals:!!N.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!N.attributes.uv&&(te||rt),fog:!!p,useFog:y.fog===!0,fogExp2:!!p&&p.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||N.attributes.normal===void 0&&Me===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:x,reversedDepthBuffer:Mt,skinning:U.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:ut,morphTextureStride:ft,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numLightProbeGrids:_.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:n.shadowMap.enabled&&L.length>0,shadowMapType:n.shadowMap.type,toneMapping:Bt,decodeVideoTexture:te&&y.map.isVideoTexture===!0&&he.getTransfer(y.map.colorSpace)===be,decodeVideoTextureEmissive:sn&&y.emissiveMap.isVideoTexture===!0&&he.getTransfer(y.emissiveMap.colorSpace)===be,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===fi,flipSided:y.side===dn,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:lt&&y.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(lt&&y.extensions.multiDraw===!0||gt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Et.vertexUv1s=l.has(1),Et.vertexUv2s=l.has(2),Et.vertexUv3s=l.has(3),l.clear(),Et}function u(y){let T=[];if(y.shaderID?T.push(y.shaderID):(T.push(y.customVertexShaderID),T.push(y.customFragmentShaderID)),y.defines!==void 0)for(let L in y.defines)T.push(L),T.push(y.defines[L]);return y.isRawShaderMaterial===!1&&(m(T,y),A(T,y),T.push(n.outputColorSpace)),T.push(y.customProgramCacheKey),T.join()}function m(y,T){y.push(T.precision),y.push(T.outputColorSpace),y.push(T.envMapMode),y.push(T.envMapCubeUVHeight),y.push(T.mapUv),y.push(T.alphaMapUv),y.push(T.lightMapUv),y.push(T.aoMapUv),y.push(T.bumpMapUv),y.push(T.normalMapUv),y.push(T.displacementMapUv),y.push(T.emissiveMapUv),y.push(T.metalnessMapUv),y.push(T.roughnessMapUv),y.push(T.anisotropyMapUv),y.push(T.clearcoatMapUv),y.push(T.clearcoatNormalMapUv),y.push(T.clearcoatRoughnessMapUv),y.push(T.iridescenceMapUv),y.push(T.iridescenceThicknessMapUv),y.push(T.sheenColorMapUv),y.push(T.sheenRoughnessMapUv),y.push(T.specularMapUv),y.push(T.specularColorMapUv),y.push(T.specularIntensityMapUv),y.push(T.transmissionMapUv),y.push(T.thicknessMapUv),y.push(T.combine),y.push(T.fogExp2),y.push(T.sizeAttenuation),y.push(T.morphTargetsCount),y.push(T.morphAttributeCount),y.push(T.numSunLights),y.push(T.numDirLights),y.push(T.numPointLights),y.push(T.numSpotLights),y.push(T.numSpotLightMaps),y.push(T.numHemiLights),y.push(T.numRectAreaLights),y.push(T.numSunLightShadows),y.push(T.numDirLightShadows),y.push(T.numPointLightShadows),y.push(T.numSpotLightShadows),y.push(T.numSpotLightShadowsWithMaps),y.push(T.numLightProbes),y.push(T.shadowMapType),y.push(T.toneMapping),y.push(T.numClippingPlanes),y.push(T.numClipIntersection),y.push(T.depthPacking)}function A(y,T){a.disableAll(),T.instancing&&a.enable(0),T.instancingColor&&a.enable(1),T.instancingMorph&&a.enable(2),T.matcap&&a.enable(3),T.envMap&&a.enable(4),T.normalMapObjectSpace&&a.enable(5),T.normalMapTangentSpace&&a.enable(6),T.clearcoat&&a.enable(7),T.iridescence&&a.enable(8),T.alphaTest&&a.enable(9),T.vertexColors&&a.enable(10),T.vertexAlphas&&a.enable(11),T.vertexUv1s&&a.enable(12),T.vertexUv2s&&a.enable(13),T.vertexUv3s&&a.enable(14),T.vertexTangents&&a.enable(15),T.anisotropy&&a.enable(16),T.alphaHash&&a.enable(17),T.batching&&a.enable(18),T.dispersion&&a.enable(19),T.retroreflection&&a.enable(24),T.batchingColor&&a.enable(20),T.gradientMap&&a.enable(21),T.packedNormalMap&&a.enable(22),T.vertexNormals&&a.enable(23),y.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.reversedDepthBuffer&&a.enable(4),T.skinning&&a.enable(5),T.morphTargets&&a.enable(6),T.morphNormals&&a.enable(7),T.morphColors&&a.enable(8),T.premultipliedAlpha&&a.enable(9),T.shadowMapEnabled&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),T.decodeVideoTextureEmissive&&a.enable(20),T.alphaToCoverage&&a.enable(21),T.numLightProbeGrids>0&&a.enable(22),T.hasPositionAttribute&&a.enable(23),y.push(a.mask)}function P(y){let T=d[y.type],L;if(T){let O=gi[T];L=qh.clone(O.uniforms)}else L=y.uniforms;return L}function S(y,T){let L=f.get(T);return L!==void 0?++L.usedTimes:(L=new z0(n,T,y,s),c.push(L),f.set(T,L)),L}function w(y){if(--y.usedTimes===0){let T=c.indexOf(y);c[T]=c[c.length-1],c.pop(),f.delete(y.cacheKey),y.destroy()}}function E(y){o.remove(y)}function C(){o.dispose()}return{getParameters:M,getProgramCacheKey:u,getUniforms:P,acquireProgram:S,releaseProgram:w,releaseShaderCache:E,programs:c,dispose:C}}function H0(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function W0(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.materialVariant!==t.materialVariant?n.materialVariant-t.materialVariant:n.z!==t.z?n.z-t.z:n.id-t.id}function du(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function fu(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function a(h){let d=0;return h.isInstancedMesh&&(d+=2),h.isSkinnedMesh&&(d+=1),d}function o(h,d,g,M,u,m){let A=n[t];return A===void 0?(A={id:h.id,object:h,geometry:d,material:g,materialVariant:a(h),groupOrder:M,renderOrder:h.renderOrder,z:u,group:m},n[t]=A):(A.id=h.id,A.object=h,A.geometry=d,A.material=g,A.materialVariant=a(h),A.groupOrder=M,A.renderOrder=h.renderOrder,A.z=u,A.group=m),t++,A}function l(h,d,g,M,u,m,A){A.reversedDepth===!0&&(u=-u);let P=o(h,d,g,M,u,m);g.transmission>0?i.push(P):g.transparent===!0?s.push(P):e.push(P)}function c(h,d,g,M,u,m){let A=o(h,d,g,M,u,m);g.transmission>0?i.unshift(A):g.transparent===!0?s.unshift(A):e.unshift(A)}function f(h,d){e.length>1&&e.sort(h||W0),i.length>1&&i.sort(d||du),s.length>1&&s.sort(d||du)}function x(){for(let h=t,d=n.length;h<d;h++){let g=n[h];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:x,sort:f}}function X0(){let n=new WeakMap;function t(i,s){let r=n.get(i),a;return r===void 0?(a=new fu,n.set(i,[a])):s>=r.length?(a=new fu,r.push(a)):a=r[s],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function q0(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new Y,color:new ae};break;case"SpotLight":e={position:new Y,direction:new Y,color:new ae,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new Y,color:new ae,distance:0,decay:0};break;case"HemisphereLight":e={direction:new Y,skyColor:new ae,groundColor:new ae};break;case"RectAreaLight":e={color:new ae,position:new Y,halfWidth:new Y,halfHeight:new Y};break}return n[t.id]=e,e}}}function Y0(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ce};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ce};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ce,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var Z0=0;function J0(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function $0(n){let t=new q0,e=Y0(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new Y);let s=new Y,r=new Qt,a=new Qt;function o(c){let f=0,x=0,h=0;for(let U=0;U<9;U++)i.probe[U].set(0,0,0);let d=0,g=0,M=0,u=0,m=0,A=0,P=0,S=0,w=0,E=0,C=0,y=0,T=0,L=0;c.sort(J0);for(let U=0,_=c.length;U<_;U++){let p=c[U],N=p.color,z=p.intensity,B=p.distance,J=null;if(p.shadow&&p.shadow.map&&(p.shadow.map.texture.format===Zi?J=p.shadow.map.texture:J=p.shadow.map.depthTexture||p.shadow.map.texture),p.isAmbientLight)f+=N.r*z,x+=N.g*z,h+=N.b*z;else if(p.isLightProbe){for(let Z=0;Z<9;Z++)i.probe[Z].addScaledVector(p.sh.coefficients[Z],z);L++}else if(p.isSunLight){let Z=t.get(p);if(Z.color.copy(p.color).multiplyScalar(p.intensity),p.castShadow){let tt=p.shadow,Q=e.get(p);Q.shadowIntensity=tt.intensity,Q.shadowBias=tt.bias,Q.shadowNormalBias=tt.normalBias,Q.shadowRadius=tt.radius,Q.shadowMapSize.copy(tt.mapSize).multiply(tt.getFrameExtents()),i.sunShadow[g]=Q,i.sunShadowMap[g]=J;let ut=tt.getViewportCount();for(let ft=0;ft<ut;ft++)i.sunShadowMatrix[M+ft]=tt.getMatrix(ft),i.sunShadowCascade[M+ft]=tt._cascadeData[ft];M+=ut,g++}i.sun[d]=Z,d++}else if(p.isDirectionalLight){let Z=t.get(p);if(Z.color.copy(p.color).multiplyScalar(p.intensity),p.castShadow){let tt=p.shadow,Q=e.get(p);Q.shadowIntensity=tt.intensity,Q.shadowBias=tt.bias,Q.shadowNormalBias=tt.normalBias,Q.shadowRadius=tt.radius,Q.shadowMapSize=tt.mapSize,i.directionalShadow[u]=Q,i.directionalShadowMap[u]=J,i.directionalShadowMatrix[u]=p.shadow.matrix,w++}i.directional[u]=Z,u++}else if(p.isSpotLight){let Z=t.get(p);Z.position.setFromMatrixPosition(p.matrixWorld),Z.color.copy(N).multiplyScalar(z),Z.distance=B,Z.coneCos=Math.cos(p.angle),Z.penumbraCos=Math.cos(p.angle*(1-p.penumbra)),Z.decay=p.decay,i.spot[A]=Z;let tt=p.shadow;if(p.map&&(i.spotLightMap[y]=p.map,y++,tt.updateMatrices(p),p.castShadow&&T++),i.spotLightMatrix[A]=tt.matrix,p.castShadow){let Q=e.get(p);Q.shadowIntensity=tt.intensity,Q.shadowBias=tt.bias,Q.shadowNormalBias=tt.normalBias,Q.shadowRadius=tt.radius,Q.shadowMapSize=tt.mapSize,i.spotShadow[A]=Q,i.spotShadowMap[A]=J,C++}A++}else if(p.isRectAreaLight){let Z=t.get(p);Z.color.copy(N).multiplyScalar(z),Z.halfWidth.set(p.width*.5,0,0),Z.halfHeight.set(0,p.height*.5,0),i.rectArea[P]=Z,P++}else if(p.isPointLight){let Z=t.get(p);if(Z.color.copy(p.color).multiplyScalar(p.intensity),Z.distance=p.distance,Z.decay=p.decay,p.castShadow){let tt=p.shadow,Q=e.get(p);Q.shadowIntensity=tt.intensity,Q.shadowBias=tt.bias,Q.shadowNormalBias=tt.normalBias,Q.shadowRadius=tt.radius,Q.shadowMapSize=tt.mapSize,Q.shadowCameraNear=tt.camera.near,Q.shadowCameraFar=tt.camera.far,i.pointShadow[m]=Q,i.pointShadowMap[m]=J,i.pointShadowMatrix[m]=p.shadow.matrix,E++}i.point[m]=Z,m++}else if(p.isHemisphereLight){let Z=t.get(p);Z.skyColor.copy(p.color).multiplyScalar(z),Z.groundColor.copy(p.groundColor).multiplyScalar(z),i.hemi[S]=Z,S++}}P>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=St.LTC_FLOAT_1,i.rectAreaLTC2=St.LTC_FLOAT_2):(i.rectAreaLTC1=St.LTC_HALF_1,i.rectAreaLTC2=St.LTC_HALF_2)),i.ambient[0]=f,i.ambient[1]=x,i.ambient[2]=h;let O=i.hash;(O.sunLength!==d||O.directionalLength!==u||O.pointLength!==m||O.spotLength!==A||O.rectAreaLength!==P||O.hemiLength!==S||O.numSunShadows!==g||O.numDirectionalShadows!==w||O.numPointShadows!==E||O.numSpotShadows!==C||O.numSpotMaps!==y||O.numLightProbes!==L)&&(i.sun.length=d,i.directional.length=u,i.spot.length=A,i.rectArea.length=P,i.point.length=m,i.hemi.length=S,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=M,i.sunShadowCascade.length=M,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=E,i.pointShadowMap.length=E,i.pointShadowMatrix.length=E,i.spotShadow.length=C,i.spotShadowMap.length=C,i.spotLightMatrix.length=C+y-T,i.spotLightMap.length=y,i.numSpotLightShadowsWithMaps=T,i.numLightProbes=L,O.sunLength=d,O.directionalLength=u,O.pointLength=m,O.spotLength=A,O.rectAreaLength=P,O.hemiLength=S,O.numSunShadows=g,O.numDirectionalShadows=w,O.numPointShadows=E,O.numSpotShadows=C,O.numSpotMaps=y,O.numLightProbes=L,i.version=Z0++)}function l(c,f){let x=0,h=0,d=0,g=0,M=0,u=0,m=f.matrixWorldInverse;for(let A=0,P=c.length;A<P;A++){let S=c[A];if(S.isSunLight){let w=i.sun[x];w.direction.setFromMatrixPosition(S.matrixWorld),w.direction.transformDirection(m),x++}else if(S.isDirectionalLight){let w=i.directional[h];w.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),h++}else if(S.isSpotLight){let w=i.spot[g];w.position.setFromMatrixPosition(S.matrixWorld),w.position.applyMatrix4(m),w.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),g++}else if(S.isRectAreaLight){let w=i.rectArea[M];w.position.setFromMatrixPosition(S.matrixWorld),w.position.applyMatrix4(m),a.identity(),r.copy(S.matrixWorld),r.premultiply(m),a.extractRotation(r),w.halfWidth.set(S.width*.5,0,0),w.halfHeight.set(0,S.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),M++}else if(S.isPointLight){let w=i.point[d];w.position.setFromMatrixPosition(S.matrixWorld),w.position.applyMatrix4(m),d++}else if(S.isHemisphereLight){let w=i.hemi[u];w.direction.setFromMatrixPosition(S.matrixWorld),w.direction.transformDirection(m),u++}}}return{setup:o,setupView:l,state:i}}function pu(n){let t=new $0(n),e=[],i=[],s=[];function r(h){x.camera=h,e.length=0,i.length=0,s.length=0}function a(h){e.push(h)}function o(h){i.push(h)}function l(h){s.push(h)}function c(){t.setup(e)}function f(h){t.setupView(e,h)}let x={lightsArray:e,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:x,setupLights:c,setupLightsView:f,pushLight:a,pushShadow:o,pushLightProbeGrid:l}}function K0(n){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new pu(n),t.set(s,[o])):r>=a.length?(o=new pu(n),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var j0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Q0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,tg=[new Y(1,0,0),new Y(-1,0,0),new Y(0,1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1)],eg=[new Y(0,-1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1),new Y(0,-1,0),new Y(0,-1,0)],mu=new Qt,Fr=new Y,xc=new Y;function ng(n,t,e){let i=new Us,s=new ce,r=new ce,a=new ye,o=new Pa,l=new La,c={},f=e.maxTextureSize,x={[Xi]:dn,[dn]:Xi,[fi]:fi},h=new un({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ce},radius:{value:4}},vertexShader:j0,fragmentShader:Q0}),d=h.clone();d.defines.HORIZONTAL_PASS=1;let g=new ln;g.setAttribute("position",new Be(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let M=new Ke(g,h),u=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=rs;let m=this.type;this.render=function(E,C,y){if(u.enabled===!1||u.autoUpdate===!1&&u.needsUpdate===!1||E.length===0)return;this.type===lh&&(Xt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=rs);let T=n.getRenderTarget(),L=n.getActiveCubeFace(),O=n.getActiveMipmapLevel(),U=n.state;U.setBlending(pi),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let _=m!==this.type;_&&C.traverse(function(p){p.material&&(Array.isArray(p.material)?p.material.forEach(N=>N.needsUpdate=!0):p.material.needsUpdate=!0)});for(let p=0,N=E.length;p<N;p++){let z=E[p],B=z.shadow;if(B===void 0){Xt("WebGLShadowMap:",z,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);let J=B.getFrameExtents();s.multiply(J),r.copy(B.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(r.x=Math.floor(f/J.x),s.x=r.x*J.x,B.mapSize.x=r.x),s.y>f&&(r.y=Math.floor(f/J.y),s.y=r.y*J.y,B.mapSize.y=r.y));let Z=n.state.buffers.depth.getReversed();if(B.camera._reversedDepth=Z,B.map===null||_===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===zs){if(z.isPointLight){Xt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new Cn(s.x,s.y,{format:Zi,type:ei,minFilter:hn,magFilter:hn,generateMipmaps:!1}),B.map.texture.name=z.name+".shadowMap",B.map.depthTexture=new Vi(s.x,s.y,Wn),B.map.depthTexture.name=z.name+".shadowMapDepth",B.map.depthTexture.format=hi,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=an,B.map.depthTexture.magFilter=an}else z.isPointLight?(B.map=new ko(s.x),B.map.depthTexture=new Ra(s.x,ti)):(B.map=new Cn(s.x,s.y),B.map.depthTexture=new Vi(s.x,s.y,ti)),B.map.depthTexture.name=z.name+".shadowMap",B.map.depthTexture.format=hi,this.type===rs?(B.map.depthTexture.compareFunction=Z?Fo:Uo,B.map.depthTexture.minFilter=hn,B.map.depthTexture.magFilter=hn):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=an,B.map.depthTexture.magFilter=an);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==s.x||B.map.height!==s.y)&&B.map.setSize(s.x,s.y);let tt=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();z.isPointLight!==!0&&B.updateMatrices(z,y);for(let Q=0;Q<tt;Q++){let ut=B.getCamera(Q);if(z.isPointLight){let ft=B.camera,Ht=B.matrix,Ft=z.distance||ft.far;Ft!==ft.far&&(ft.far=Ft,ft.updateProjectionMatrix()),Fr.setFromMatrixPosition(z.matrixWorld),ft.position.copy(Fr),xc.copy(ft.position),xc.add(tg[Q]),ft.up.copy(eg[Q]),ft.lookAt(xc),ft.updateMatrixWorld(),Ht.makeTranslation(-Fr.x,-Fr.y,-Fr.z),mu.multiplyMatrices(ft.projectionMatrix,ft.matrixWorldInverse),B._frustum.setFromProjectionMatrix(mu,ft.coordinateSystem,ft.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)n.setRenderTarget(B.map,Q),n.clear();else{Q===0&&(n.setRenderTarget(B.map),n.clear());let ft=B.getViewport(Q);a.set(r.x*ft.x,r.y*ft.y,r.x*ft.z,r.y*ft.w),U.viewport(a)}i=B.getFrustum(Q),S(C,y,ut,z,this.type)}B.isPointLightShadow!==!0&&this.type===zs&&A(B,y),B.needsUpdate=!1}m=this.type,u.needsUpdate=!1,n.setRenderTarget(T,L,O)};function A(E,C){let y=t.update(M);h.defines.VSM_SAMPLES!==E.blurSamples&&(h.defines.VSM_SAMPLES=E.blurSamples,d.defines.VSM_SAMPLES=E.blurSamples,h.needsUpdate=!0,d.needsUpdate=!0),E.mapPass===null?E.mapPass=new Cn(s.x,s.y,{format:Zi,type:ei}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),h.uniforms.shadow_pass.value=E.map.depthTexture,h.uniforms.resolution.value.set(E.map.width,E.map.height),h.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(C,null,y,h,M,null),d.uniforms.shadow_pass.value=E.mapPass.texture,d.uniforms.resolution.value.set(E.map.width,E.map.height),d.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(C,null,y,d,M,null)}function P(E,C,y,T){let L=null,O=y.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(O!==void 0)L=O;else if(L=y.isPointLight===!0?l:o,n.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){let U=L.uuid,_=C.uuid,p=c[U];p===void 0&&(p={},c[U]=p);let N=p[_];N===void 0&&(N=L.clone(),p[_]=N,C.addEventListener("dispose",w)),L=N}if(L.visible=C.visible,L.wireframe=C.wireframe,T===zs?L.side=C.shadowSide!==null?C.shadowSide:C.side:L.side=C.shadowSide!==null?C.shadowSide:x[C.side],L.alphaMap=C.alphaMap,L.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,L.map=C.map,L.clipShadows=C.clipShadows,L.clippingPlanes=C.clippingPlanes,L.clipIntersection=C.clipIntersection,L.displacementMap=C.displacementMap,L.displacementScale=C.displacementScale,L.displacementBias=C.displacementBias,L.wireframeLinewidth=C.wireframeLinewidth,L.linewidth=C.linewidth,y.isPointLight===!0&&L.isMeshDistanceMaterial===!0){let U=n.properties.get(L);U.light=y}return L}function S(E,C,y,T,L){if(E.visible===!1)return;if(E.layers.test(C.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&L===zs)&&(!E.frustumCulled||E.intersectsFrustum(i))){E.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,E.matrixWorld);let _=t.update(E),p=E.material;if(Array.isArray(p)){let N=_.groups;for(let z=0,B=N.length;z<B;z++){let J=N[z],Z=p[J.materialIndex];if(Z&&Z.visible){let tt=P(E,Z,T,L);E.onBeforeShadow(n,E,C,y,_,tt,J),n.renderBufferDirect(y,null,_,tt,E,J),E.onAfterShadow(n,E,C,y,_,tt,J)}}}else if(p.visible){let N=P(E,p,T,L);E.onBeforeShadow(n,E,C,y,_,N,null),n.renderBufferDirect(y,null,_,N,E,null),E.onAfterShadow(n,E,C,y,_,N,null)}}let U=E.children;for(let _=0,p=U.length;_<p;_++)S(U[_],C,y,T,L)}function w(E){E.target.removeEventListener("dispose",w);for(let y in c){let T=c[y],L=E.target.uuid;L in T&&(T[L].dispose(),delete T[L])}}}function ig(n,t){function e(){let k=!1,dt=new ye,rt=null,yt=new ye(0,0,0,0);return{setMask:function(bt){rt!==bt&&!k&&(n.colorMask(bt,bt,bt,bt),rt=bt)},setLocked:function(bt){k=bt},setClear:function(bt,lt,Bt,Et,pe){pe===!0&&(bt*=Et,lt*=Et,Bt*=Et),dt.set(bt,lt,Bt,Et),yt.equals(dt)===!1&&(n.clearColor(bt,lt,Bt,Et),yt.copy(dt))},reset:function(){k=!1,rt=null,yt.set(-1,0,0,0)}}}function i(){let k=!1,dt=!1,rt=null,yt=null,bt=null;return{setReversed:function(lt){if(dt!==lt){let Bt=t.get("EXT_clip_control");lt?Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.ZERO_TO_ONE_EXT):Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.NEGATIVE_ONE_TO_ONE_EXT),dt=lt;let Et=bt;bt=null,this.setClear(Et)}},getReversed:function(){return dt},setTest:function(lt){lt?at(n.DEPTH_TEST):Mt(n.DEPTH_TEST)},setMask:function(lt){rt!==lt&&!k&&(n.depthMask(lt),rt=lt)},setFunc:function(lt){if(dt&&(lt=Wh[lt]),yt!==lt){switch(lt){case pa:n.depthFunc(n.NEVER);break;case ma:n.depthFunc(n.ALWAYS);break;case ga:n.depthFunc(n.LESS);break;case Is:n.depthFunc(n.LEQUAL);break;case xa:n.depthFunc(n.EQUAL);break;case _a:n.depthFunc(n.GEQUAL);break;case ya:n.depthFunc(n.GREATER);break;case va:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}yt=lt}},setLocked:function(lt){k=lt},setClear:function(lt){bt!==lt&&(bt=lt,dt&&(lt=1-lt),n.clearDepth(lt))},reset:function(){k=!1,rt=null,yt=null,bt=null,dt=!1}}}function s(){let k=!1,dt=null,rt=null,yt=null,bt=null,lt=null,Bt=null,Et=null,pe=null;return{setTest:function(me){k||(me?at(n.STENCIL_TEST):Mt(n.STENCIL_TEST))},setMask:function(me){dt!==me&&!k&&(n.stencilMask(me),dt=me)},setFunc:function(me,bn,Sn){(rt!==me||yt!==bn||bt!==Sn)&&(n.stencilFunc(me,bn,Sn),rt=me,yt=bn,bt=Sn)},setOp:function(me,bn,Sn){(lt!==me||Bt!==bn||Et!==Sn)&&(n.stencilOp(me,bn,Sn),lt=me,Bt=bn,Et=Sn)},setLocked:function(me){k=me},setClear:function(me){pe!==me&&(n.clearStencil(me),pe=me)},reset:function(){k=!1,dt=null,rt=null,yt=null,bt=null,lt=null,Bt=null,Et=null,pe=null}}}let r=new e,a=new i,o=new s,l=new WeakMap,c=new WeakMap,f={},x={},h={},d=new WeakMap,g=[],M=null,u=!1,m=null,A=null,P=null,S=null,w=null,E=null,C=null,y=new ae(0,0,0),T=0,L=!1,O=null,U=null,_=null,p=null,N=null,z=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,J=0,Z=n.getParameter(n.VERSION);Z.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(Z)[1]),B=J>=1):Z.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(Z)[1]),B=J>=2);let tt=null,Q={},ut=n.getParameter(n.SCISSOR_BOX),ft=n.getParameter(n.VIEWPORT),Ht=new ye().fromArray(ut),Ft=new ye().fromArray(ft);function Tt(k,dt,rt,yt){let bt=new Uint8Array(4),lt=n.createTexture();n.bindTexture(k,lt),n.texParameteri(k,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(k,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Bt=0;Bt<rt;Bt++)k===n.TEXTURE_3D||k===n.TEXTURE_2D_ARRAY?n.texImage3D(dt,0,n.RGBA,1,1,yt,0,n.RGBA,n.UNSIGNED_BYTE,bt):n.texImage2D(dt+Bt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,bt);return lt}let et={};et[n.TEXTURE_2D]=Tt(n.TEXTURE_2D,n.TEXTURE_2D,1),et[n.TEXTURE_CUBE_MAP]=Tt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),et[n.TEXTURE_2D_ARRAY]=Tt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),et[n.TEXTURE_3D]=Tt(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),at(n.DEPTH_TEST),a.setFunc(Is),Jt(!1),Me(Nl),at(n.CULL_FACE),le(pi);function at(k){f[k]!==!0&&(n.enable(k),f[k]=!0)}function Mt(k){f[k]!==!1&&(n.disable(k),f[k]=!1)}function Nt(k,dt){return h[k]!==dt?(n.bindFramebuffer(k,dt),h[k]=dt,k===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=dt),k===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=dt),!0):!1}function gt(k,dt){let rt=g,yt=!1;if(k){rt=d.get(dt),rt===void 0&&(rt=[],d.set(dt,rt));let bt=k.textures;if(rt.length!==bt.length||rt[0]!==n.COLOR_ATTACHMENT0){for(let lt=0,Bt=bt.length;lt<Bt;lt++)rt[lt]=n.COLOR_ATTACHMENT0+lt;rt.length=bt.length,yt=!0}}else rt[0]!==n.BACK&&(rt[0]=n.BACK,yt=!0);yt&&n.drawBuffers(rt)}function te(k){return M!==k?(n.useProgram(k),M=k,!0):!1}let Xe={[as]:n.FUNC_ADD,[hh]:n.FUNC_SUBTRACT,[uh]:n.FUNC_REVERSE_SUBTRACT};Xe[dh]=n.MIN,Xe[fh]=n.MAX;let re={[ph]:n.ZERO,[mh]:n.ONE,[gh]:n.SRC_COLOR,[Bl]:n.SRC_ALPHA,[bh]:n.SRC_ALPHA_SATURATE,[vh]:n.DST_COLOR,[_h]:n.DST_ALPHA,[xh]:n.ONE_MINUS_SRC_COLOR,[zl]:n.ONE_MINUS_SRC_ALPHA,[Mh]:n.ONE_MINUS_DST_COLOR,[yh]:n.ONE_MINUS_DST_ALPHA,[Sh]:n.CONSTANT_COLOR,[wh]:n.ONE_MINUS_CONSTANT_COLOR,[Th]:n.CONSTANT_ALPHA,[Ah]:n.ONE_MINUS_CONSTANT_ALPHA};function le(k,dt,rt,yt,bt,lt,Bt,Et,pe,me){if(k===pi){u===!0&&(Mt(n.BLEND),u=!1);return}if(u===!1&&(at(n.BLEND),u=!0),k!==ch){if(k!==m||me!==L){if((A!==as||w!==as)&&(n.blendEquation(n.FUNC_ADD),A=as,w=as),me)switch(k){case ks:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ul:n.blendFunc(n.ONE,n.ONE);break;case Fl:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ol:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Yt("WebGLState: Invalid blending: ",k);break}else switch(k){case ks:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ul:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Fl:Yt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ol:Yt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Yt("WebGLState: Invalid blending: ",k);break}P=null,S=null,E=null,C=null,y.set(0,0,0),T=0,m=k,L=me}return}bt=bt||dt,lt=lt||rt,Bt=Bt||yt,(dt!==A||bt!==w)&&(n.blendEquationSeparate(Xe[dt],Xe[bt]),A=dt,w=bt),(rt!==P||yt!==S||lt!==E||Bt!==C)&&(n.blendFuncSeparate(re[rt],re[yt],re[lt],re[Bt]),P=rt,S=yt,E=lt,C=Bt),(Et.equals(y)===!1||pe!==T)&&(n.blendColor(Et.r,Et.g,Et.b,pe),y.copy(Et),T=pe),m=k,L=!1}function fe(k,dt){k.side===fi?Mt(n.CULL_FACE):at(n.CULL_FACE);let rt=k.side===dn;dt&&(rt=!rt),Jt(rt),k.blending===ks&&k.transparent===!1?le(pi):le(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),a.setFunc(k.depthFunc),a.setTest(k.depthTest),a.setMask(k.depthWrite),r.setMask(k.colorWrite);let yt=k.stencilWrite;o.setTest(yt),yt&&(o.setMask(k.stencilWriteMask),o.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),o.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),sn(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?at(n.SAMPLE_ALPHA_TO_COVERAGE):Mt(n.SAMPLE_ALPHA_TO_COVERAGE)}function Jt(k){O!==k&&(k?n.frontFace(n.CW):n.frontFace(n.CCW),O=k)}function Me(k){k!==ah?(at(n.CULL_FACE),k!==U&&(k===Nl?n.cullFace(n.BACK):k===oh?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Mt(n.CULL_FACE),U=k}function Ze(k){k!==_&&(B&&n.lineWidth(k),_=k)}function sn(k,dt,rt){k?(at(n.POLYGON_OFFSET_FILL),(p!==dt||N!==rt)&&(p=dt,N=rt,a.getReversed()&&(dt=-dt),n.polygonOffset(dt,rt))):Mt(n.POLYGON_OFFSET_FILL)}function Re(k){k?at(n.SCISSOR_TEST):Mt(n.SCISSOR_TEST)}function Fe(k){k===void 0&&(k=n.TEXTURE0+z-1),tt!==k&&(n.activeTexture(k),tt=k)}function W(k,dt,rt){rt===void 0&&(tt===null?rt=n.TEXTURE0+z-1:rt=tt);let yt=Q[rt];yt===void 0&&(yt={type:void 0,texture:void 0},Q[rt]=yt),(yt.type!==k||yt.texture!==dt)&&(tt!==rt&&(n.activeTexture(rt),tt=rt),n.bindTexture(k,dt||et[k]),yt.type=k,yt.texture=dt)}function je(){let k=Q[tt];k!==void 0&&k.type!==void 0&&(n.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function de(){try{n.compressedTexImage2D(...arguments)}catch(k){Yt("WebGLState:",k)}}function I(){try{n.compressedTexImage3D(...arguments)}catch(k){Yt("WebGLState:",k)}}function v(){try{n.texSubImage2D(...arguments)}catch(k){Yt("WebGLState:",k)}}function q(){try{n.texSubImage3D(...arguments)}catch(k){Yt("WebGLState:",k)}}function j(){try{n.compressedTexSubImage2D(...arguments)}catch(k){Yt("WebGLState:",k)}}function it(){try{n.compressedTexSubImage3D(...arguments)}catch(k){Yt("WebGLState:",k)}}function ht(){try{n.texStorage2D(...arguments)}catch(k){Yt("WebGLState:",k)}}function pt(){try{n.texStorage3D(...arguments)}catch(k){Yt("WebGLState:",k)}}function st(){try{n.texImage2D(...arguments)}catch(k){Yt("WebGLState:",k)}}function ot(){try{n.texImage3D(...arguments)}catch(k){Yt("WebGLState:",k)}}function vt(k){return x[k]!==void 0?x[k]:n.getParameter(k)}function At(k,dt){x[k]!==dt&&(n.pixelStorei(k,dt),x[k]=dt)}function _t(k){Ht.equals(k)===!1&&(n.scissor(k.x,k.y,k.z,k.w),Ht.copy(k))}function mt(k){Ft.equals(k)===!1&&(n.viewport(k.x,k.y,k.z,k.w),Ft.copy(k))}function Ot(k,dt){let rt=c.get(dt);rt===void 0&&(rt=new WeakMap,c.set(dt,rt));let yt=rt.get(k);yt===void 0&&(yt=n.getUniformBlockIndex(dt,k.name),rt.set(k,yt))}function Vt(k,dt){let yt=c.get(dt).get(k);l.get(dt)!==yt&&(n.uniformBlockBinding(dt,yt,k.__bindingPointIndex),l.set(dt,yt))}function qt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),f={},x={},tt=null,Q={},h={},d=new WeakMap,g=[],M=null,u=!1,m=null,A=null,P=null,S=null,w=null,E=null,C=null,y=new ae(0,0,0),T=0,L=!1,O=null,U=null,_=null,p=null,N=null,Ht.set(0,0,n.canvas.width,n.canvas.height),Ft.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:at,disable:Mt,bindFramebuffer:Nt,drawBuffers:gt,useProgram:te,setBlending:le,setMaterial:fe,setFlipSided:Jt,setCullFace:Me,setLineWidth:Ze,setPolygonOffset:sn,setScissorTest:Re,activeTexture:Fe,bindTexture:W,unbindTexture:je,compressedTexImage2D:de,compressedTexImage3D:I,texImage2D:st,texImage3D:ot,pixelStorei:At,getParameter:vt,updateUBOMapping:Ot,uniformBlockBinding:Vt,texStorage2D:ht,texStorage3D:pt,texSubImage2D:v,texSubImage3D:q,compressedTexSubImage2D:j,compressedTexSubImage3D:it,scissor:_t,viewport:mt,reset:qt}}function sg(n,t,e,i,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ce,f=new WeakMap,x=new Set,h,d=new WeakMap,g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function M(I,v){return g?new OffscreenCanvas(I,v):ur("canvas")}function u(I,v,q){let j=1,it=de(I);if((it.width>q||it.height>q)&&(j=q/Math.max(it.width,it.height)),j<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let ht=Math.floor(j*it.width),pt=Math.floor(j*it.height);h===void 0&&(h=M(ht,pt));let st=v?M(ht,pt):h;return st.width=ht,st.height=pt,st.getContext("2d").drawImage(I,0,0,ht,pt),Xt("WebGLRenderer: Texture has been resized from ("+it.width+"x"+it.height+") to ("+ht+"x"+pt+")."),st}else return"data"in I&&Xt("WebGLRenderer: Image in DataTexture is too big ("+it.width+"x"+it.height+")."),I;return I}function m(I){return I.generateMipmaps}function A(I){n.generateMipmap(I)}function P(I){return I.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?n.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function S(I,v,q,j,it,ht=!1){if(I!==null){if(n[I]!==void 0)return n[I];Xt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let pt;j&&(pt=t.get("EXT_texture_norm16"),pt||Xt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let st=v;if(v===n.RED&&(q===n.FLOAT&&(st=n.R32F),q===n.HALF_FLOAT&&(st=n.R16F),q===n.UNSIGNED_BYTE&&(st=n.R8),q===n.UNSIGNED_SHORT&&pt&&(st=pt.R16_EXT),q===n.SHORT&&pt&&(st=pt.R16_SNORM_EXT)),v===n.RED_INTEGER&&(q===n.UNSIGNED_BYTE&&(st=n.R8UI),q===n.UNSIGNED_SHORT&&(st=n.R16UI),q===n.UNSIGNED_INT&&(st=n.R32UI),q===n.BYTE&&(st=n.R8I),q===n.SHORT&&(st=n.R16I),q===n.INT&&(st=n.R32I)),v===n.RG&&(q===n.FLOAT&&(st=n.RG32F),q===n.HALF_FLOAT&&(st=n.RG16F),q===n.UNSIGNED_BYTE&&(st=n.RG8),q===n.UNSIGNED_SHORT&&pt&&(st=pt.RG16_EXT),q===n.SHORT&&pt&&(st=pt.RG16_SNORM_EXT)),v===n.RG_INTEGER&&(q===n.UNSIGNED_BYTE&&(st=n.RG8UI),q===n.UNSIGNED_SHORT&&(st=n.RG16UI),q===n.UNSIGNED_INT&&(st=n.RG32UI),q===n.BYTE&&(st=n.RG8I),q===n.SHORT&&(st=n.RG16I),q===n.INT&&(st=n.RG32I)),v===n.RGB_INTEGER&&(q===n.UNSIGNED_BYTE&&(st=n.RGB8UI),q===n.UNSIGNED_SHORT&&(st=n.RGB16UI),q===n.UNSIGNED_INT&&(st=n.RGB32UI),q===n.BYTE&&(st=n.RGB8I),q===n.SHORT&&(st=n.RGB16I),q===n.INT&&(st=n.RGB32I)),v===n.RGBA_INTEGER&&(q===n.UNSIGNED_BYTE&&(st=n.RGBA8UI),q===n.UNSIGNED_SHORT&&(st=n.RGBA16UI),q===n.UNSIGNED_INT&&(st=n.RGBA32UI),q===n.BYTE&&(st=n.RGBA8I),q===n.SHORT&&(st=n.RGBA16I),q===n.INT&&(st=n.RGBA32I)),v===n.RGB&&(q===n.UNSIGNED_SHORT&&pt&&(st=pt.RGB16_EXT),q===n.SHORT&&pt&&(st=pt.RGB16_SNORM_EXT),q===n.UNSIGNED_INT_5_9_9_9_REV&&(st=n.RGB9_E5),q===n.UNSIGNED_INT_10F_11F_11F_REV&&(st=n.R11F_G11F_B10F)),v===n.RGBA){let ot=ht?hr:he.getTransfer(it);q===n.FLOAT&&(st=n.RGBA32F),q===n.HALF_FLOAT&&(st=n.RGBA16F),q===n.UNSIGNED_BYTE&&(st=ot===be?n.SRGB8_ALPHA8:n.RGBA8),q===n.UNSIGNED_SHORT&&pt&&(st=pt.RGBA16_EXT),q===n.SHORT&&pt&&(st=pt.RGBA16_SNORM_EXT),q===n.UNSIGNED_SHORT_4_4_4_4&&(st=n.RGBA4),q===n.UNSIGNED_SHORT_5_5_5_1&&(st=n.RGB5_A1)}return(st===n.R16F||st===n.R32F||st===n.RG16F||st===n.RG32F||st===n.RGBA16F||st===n.RGBA32F)&&t.get("EXT_color_buffer_float"),st}function w(I,v){let q;return I?v===null||v===ti||v===Gs?q=n.DEPTH24_STENCIL8:v===Wn?q=n.DEPTH32F_STENCIL8:v===Vs&&(q=n.DEPTH24_STENCIL8,Xt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===ti||v===Gs?q=n.DEPTH_COMPONENT24:v===Wn?q=n.DEPTH_COMPONENT32F:v===Vs&&(q=n.DEPTH_COMPONENT16),q}function E(I,v){return m(I)===!0||I.isFramebufferTexture&&I.minFilter!==an&&I.minFilter!==hn?Math.log2(Math.max(v.width,v.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?v.mipmaps.length:1}function C(I){let v=I.target;v.removeEventListener("dispose",C),T(v),v.isVideoTexture&&f.delete(v),v.isHTMLTexture&&x.delete(v)}function y(I){let v=I.target;v.removeEventListener("dispose",y),O(v)}function T(I){let v=i.get(I);if(v.__webglInit===void 0)return;let q=I.source,j=d.get(q);if(j){let it=j[v.__cacheKey];it.usedTimes--,it.usedTimes===0&&L(I),Object.keys(j).length===0&&d.delete(q)}i.remove(I)}function L(I){let v=i.get(I);n.deleteTexture(v.__webglTexture);let q=I.source,j=d.get(q);delete j[v.__cacheKey],a.memory.textures--}function O(I){let v=i.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),i.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(v.__webglFramebuffer[j]))for(let it=0;it<v.__webglFramebuffer[j].length;it++)n.deleteFramebuffer(v.__webglFramebuffer[j][it]);else n.deleteFramebuffer(v.__webglFramebuffer[j]);v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer[j])}else{if(Array.isArray(v.__webglFramebuffer))for(let j=0;j<v.__webglFramebuffer.length;j++)n.deleteFramebuffer(v.__webglFramebuffer[j]);else n.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&n.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let j=0;j<v.__webglColorRenderbuffer.length;j++)v.__webglColorRenderbuffer[j]&&n.deleteRenderbuffer(v.__webglColorRenderbuffer[j]);v.__webglDepthRenderbuffer&&n.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let q=I.textures;for(let j=0,it=q.length;j<it;j++){let ht=i.get(q[j]);ht.__webglTexture&&(n.deleteTexture(ht.__webglTexture),a.memory.textures--),i.remove(q[j])}i.remove(I)}let U=0;function _(){U=0}function p(){return U}function N(I){U=I}function z(){let I=U;return I>=s.maxTextures&&Xt("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+s.maxTextures),U+=1,I}function B(I){let v=[];return v.push(I.wrapS),v.push(I.wrapT),v.push(I.wrapR||0),v.push(I.magFilter),v.push(I.minFilter),v.push(I.anisotropy),v.push(I.internalFormat),v.push(I.format),v.push(I.type),v.push(I.generateMipmaps),v.push(I.premultiplyAlpha),v.push(I.flipY),v.push(I.unpackAlignment),v.push(I.colorSpace),v.join()}function J(I,v){let q=i.get(I);if(I.isVideoTexture&&W(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&q.__version!==I.version){let j=I.image;if(j===null)Xt("WebGLRenderer: Texture marked for update but no image data found.");else if(j.complete===!1)Xt("WebGLRenderer: Texture marked for update but image is incomplete");else{Mt(q,I,v);return}}else I.isExternalTexture&&(q.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,q.__webglTexture,n.TEXTURE0+v)}function Z(I,v){let q=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&q.__version!==I.version){Mt(q,I,v);return}else I.isExternalTexture&&(q.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(n.TEXTURE_2D_ARRAY,q.__webglTexture,n.TEXTURE0+v)}function tt(I,v){let q=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&q.__version!==I.version){Mt(q,I,v);return}e.bindTexture(n.TEXTURE_3D,q.__webglTexture,n.TEXTURE0+v)}function Q(I,v){let q=i.get(I);if(I.isCubeDepthTexture!==!0&&I.version>0&&q.__version!==I.version){Nt(q,I,v);return}e.bindTexture(n.TEXTURE_CUBE_MAP,q.__webglTexture,n.TEXTURE0+v)}let ut={[Ma]:n.REPEAT,[li]:n.CLAMP_TO_EDGE,[ba]:n.MIRRORED_REPEAT},ft={[an]:n.NEAREST,[Ih]:n.NEAREST_MIPMAP_NEAREST,[Cr]:n.NEAREST_MIPMAP_LINEAR,[hn]:n.LINEAR,[$a]:n.LINEAR_MIPMAP_NEAREST,[Qn]:n.LINEAR_MIPMAP_LINEAR},Ht={[Nh]:n.NEVER,[zh]:n.ALWAYS,[Uh]:n.LESS,[Uo]:n.LEQUAL,[Fh]:n.EQUAL,[Fo]:n.GEQUAL,[Oh]:n.GREATER,[Bh]:n.NOTEQUAL};function Ft(I,v){if(v.type===Wn&&t.has("OES_texture_float_linear")===!1&&(v.magFilter===hn||v.magFilter===$a||v.magFilter===Cr||v.magFilter===Qn||v.minFilter===hn||v.minFilter===$a||v.minFilter===Cr||v.minFilter===Qn)&&Xt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(I,n.TEXTURE_WRAP_S,ut[v.wrapS]),n.texParameteri(I,n.TEXTURE_WRAP_T,ut[v.wrapT]),(I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY)&&n.texParameteri(I,n.TEXTURE_WRAP_R,ut[v.wrapR]),n.texParameteri(I,n.TEXTURE_MAG_FILTER,ft[v.magFilter]),n.texParameteri(I,n.TEXTURE_MIN_FILTER,ft[v.minFilter]),v.compareFunction&&(n.texParameteri(I,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(I,n.TEXTURE_COMPARE_FUNC,Ht[v.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===an||v.minFilter!==Cr&&v.minFilter!==Qn||v.type===Wn&&t.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||i.get(v).__currentAnisotropy){let q=t.get("EXT_texture_filter_anisotropic");n.texParameterf(I,q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),i.get(v).__currentAnisotropy=v.anisotropy}}}function Tt(I,v){let q=!1;I.__webglInit===void 0&&(I.__webglInit=!0,v.addEventListener("dispose",C));let j=v.source,it=d.get(j);it===void 0&&(it={},d.set(j,it));let ht=B(v);if(ht!==I.__cacheKey){it[ht]===void 0&&(it[ht]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,q=!0),it[ht].usedTimes++;let pt=it[I.__cacheKey];pt!==void 0&&(it[I.__cacheKey].usedTimes--,pt.usedTimes===0&&L(v)),I.__cacheKey=ht,I.__webglTexture=it[ht].texture}return q}function et(I,v,q){return Math.floor(Math.floor(I/q)/v)}function at(I,v,q,j){let ht=I.updateRanges;if(ht.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,v.width,v.height,q,j,v.data);else{ht.sort((At,_t)=>At.start-_t.start);let pt=0;for(let At=1;At<ht.length;At++){let _t=ht[pt],mt=ht[At],Ot=_t.start+_t.count,Vt=et(mt.start,v.width,4),qt=et(_t.start,v.width,4);mt.start<=Ot+1&&Vt===qt&&et(mt.start+mt.count-1,v.width,4)===Vt?_t.count=Math.max(_t.count,mt.start+mt.count-_t.start):(++pt,ht[pt]=mt)}ht.length=pt+1;let st=e.getParameter(n.UNPACK_ROW_LENGTH),ot=e.getParameter(n.UNPACK_SKIP_PIXELS),vt=e.getParameter(n.UNPACK_SKIP_ROWS);e.pixelStorei(n.UNPACK_ROW_LENGTH,v.width);for(let At=0,_t=ht.length;At<_t;At++){let mt=ht[At],Ot=Math.floor(mt.start/4),Vt=Math.ceil(mt.count/4),qt=Ot%v.width,k=Math.floor(Ot/v.width),dt=Vt,rt=1;e.pixelStorei(n.UNPACK_SKIP_PIXELS,qt),e.pixelStorei(n.UNPACK_SKIP_ROWS,k),e.texSubImage2D(n.TEXTURE_2D,0,qt,k,dt,rt,q,j,v.data)}I.clearUpdateRanges(),e.pixelStorei(n.UNPACK_ROW_LENGTH,st),e.pixelStorei(n.UNPACK_SKIP_PIXELS,ot),e.pixelStorei(n.UNPACK_SKIP_ROWS,vt)}}function Mt(I,v,q){let j=n.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(j=n.TEXTURE_2D_ARRAY),v.isData3DTexture&&(j=n.TEXTURE_3D);let it=Tt(I,v),ht=v.source;e.bindTexture(j,I.__webglTexture,n.TEXTURE0+q);let pt=i.get(ht);if(ht.version!==pt.__version||it===!0){if(e.activeTexture(n.TEXTURE0+q),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){let rt=he.getPrimaries(he.workingColorSpace),yt=v.colorSpace===Ci?null:he.getPrimaries(v.colorSpace),bt=v.colorSpace===Ci||rt===yt?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt)}e.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment);let ot=u(v.image,!1,s.maxTextureSize);ot=je(v,ot);let vt=r.convert(v.format,v.colorSpace),At=r.convert(v.type),_t=S(v.internalFormat,vt,At,v.normalized,v.colorSpace,v.isVideoTexture);Ft(j,v);let mt,Ot=v.mipmaps,Vt=v.isVideoTexture!==!0,qt=pt.__version===void 0||it===!0,k=ht.dataReady,dt=E(v,ot);if(v.isDepthTexture)_t=w(v.format===Yi,v.type),qt&&(Vt?e.texStorage2D(n.TEXTURE_2D,1,_t,ot.width,ot.height):e.texImage2D(n.TEXTURE_2D,0,_t,ot.width,ot.height,0,vt,At,null));else if(v.isDataTexture)if(Ot.length>0){Vt&&qt&&e.texStorage2D(n.TEXTURE_2D,dt,_t,Ot[0].width,Ot[0].height);for(let rt=0,yt=Ot.length;rt<yt;rt++)mt=Ot[rt],Vt?k&&e.texSubImage2D(n.TEXTURE_2D,rt,0,0,mt.width,mt.height,vt,At,mt.data):e.texImage2D(n.TEXTURE_2D,rt,_t,mt.width,mt.height,0,vt,At,mt.data);v.generateMipmaps=!1}else Vt?(qt&&e.texStorage2D(n.TEXTURE_2D,dt,_t,ot.width,ot.height),k&&at(v,ot,vt,At)):e.texImage2D(n.TEXTURE_2D,0,_t,ot.width,ot.height,0,vt,At,ot.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){Vt&&qt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,dt,_t,Ot[0].width,Ot[0].height,ot.depth);for(let rt=0,yt=Ot.length;rt<yt;rt++)if(mt=Ot[rt],v.format!==On)if(vt!==null)if(Vt){if(k)if(v.layerUpdates.size>0){let bt=ac(mt.width,mt.height,v.format,v.type);for(let lt of v.layerUpdates){let Bt=mt.data.subarray(lt*bt/mt.data.BYTES_PER_ELEMENT,(lt+1)*bt/mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,rt,0,0,lt,mt.width,mt.height,1,vt,Bt)}}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,rt,0,0,0,mt.width,mt.height,ot.depth,vt,mt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,rt,_t,mt.width,mt.height,ot.depth,0,mt.data,0,0);else Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Vt?k&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,rt,0,0,0,mt.width,mt.height,ot.depth,vt,At,mt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,rt,_t,mt.width,mt.height,ot.depth,0,vt,At,mt.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{Vt&&qt&&e.texStorage2D(n.TEXTURE_2D,dt,_t,Ot[0].width,Ot[0].height);for(let rt=0,yt=Ot.length;rt<yt;rt++)mt=Ot[rt],v.format!==On?vt!==null?Vt?k&&e.compressedTexSubImage2D(n.TEXTURE_2D,rt,0,0,mt.width,mt.height,vt,mt.data):e.compressedTexImage2D(n.TEXTURE_2D,rt,_t,mt.width,mt.height,0,mt.data):Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Vt?k&&e.texSubImage2D(n.TEXTURE_2D,rt,0,0,mt.width,mt.height,vt,At,mt.data):e.texImage2D(n.TEXTURE_2D,rt,_t,mt.width,mt.height,0,vt,At,mt.data)}else if(v.isDataArrayTexture)if(Vt){if(qt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,dt,_t,ot.width,ot.height,ot.depth),k)if(v.layerUpdates.size>0){let rt=ac(ot.width,ot.height,v.format,v.type);for(let yt of v.layerUpdates){let bt=ot.data.subarray(yt*rt/ot.data.BYTES_PER_ELEMENT,(yt+1)*rt/ot.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,yt,ot.width,ot.height,1,vt,At,bt)}v.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ot.width,ot.height,ot.depth,vt,At,ot.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,_t,ot.width,ot.height,ot.depth,0,vt,At,ot.data);else if(v.isData3DTexture)Vt?(qt&&e.texStorage3D(n.TEXTURE_3D,dt,_t,ot.width,ot.height,ot.depth),k&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ot.width,ot.height,ot.depth,vt,At,ot.data)):e.texImage3D(n.TEXTURE_3D,0,_t,ot.width,ot.height,ot.depth,0,vt,At,ot.data);else if(v.isFramebufferTexture){if(qt)if(Vt)e.texStorage2D(n.TEXTURE_2D,dt,_t,ot.width,ot.height);else{let rt=ot.width,yt=ot.height;for(let bt=0;bt<dt;bt++)e.texImage2D(n.TEXTURE_2D,bt,_t,rt,yt,0,vt,At,null),rt>>=1,yt>>=1}}else if(v.isHTMLTexture){if("texElementImage2D"in n){let rt=n.canvas;if(rt.hasAttribute("layoutsubtree")||rt.setAttribute("layoutsubtree","true"),ot.parentNode!==rt){rt.appendChild(ot),x.add(v),rt.onpaint=yt=>{let bt=yt.changedElements;for(let lt of x)bt.includes(lt.image)&&(lt.needsUpdate=!0)},rt.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,ot);else{let bt=n.RGBA,lt=n.RGBA,Bt=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,bt,lt,Bt,ot)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(Ot.length>0){if(Vt&&qt){let rt=de(Ot[0]);e.texStorage2D(n.TEXTURE_2D,dt,_t,rt.width,rt.height)}for(let rt=0,yt=Ot.length;rt<yt;rt++)mt=Ot[rt],Vt?k&&e.texSubImage2D(n.TEXTURE_2D,rt,0,0,vt,At,mt):e.texImage2D(n.TEXTURE_2D,rt,_t,vt,At,mt);v.generateMipmaps=!1}else if(Vt){if(qt){let rt=de(ot);e.texStorage2D(n.TEXTURE_2D,dt,_t,rt.width,rt.height)}k&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,vt,At,ot)}else e.texImage2D(n.TEXTURE_2D,0,_t,vt,At,ot);m(v)&&A(j),pt.__version=ht.version,v.onUpdate&&v.onUpdate(v)}I.__version=v.version}function Nt(I,v,q){if(v.image.length!==6)return;let j=Tt(I,v),it=v.source;e.bindTexture(n.TEXTURE_CUBE_MAP,I.__webglTexture,n.TEXTURE0+q);let ht=i.get(it);if(it.version!==ht.__version||j===!0){e.activeTexture(n.TEXTURE0+q);let pt=he.getPrimaries(he.workingColorSpace),st=v.colorSpace===Ci?null:he.getPrimaries(v.colorSpace),ot=v.colorSpace===Ci||pt===st?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),e.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ot);let vt=v.isCompressedTexture||v.image[0].isCompressedTexture,At=v.image[0]&&v.image[0].isDataTexture,_t=[];for(let lt=0;lt<6;lt++)!vt&&!At?_t[lt]=u(v.image[lt],!0,s.maxCubemapSize):_t[lt]=At?v.image[lt].image:v.image[lt],_t[lt]=je(v,_t[lt]);let mt=_t[0],Ot=r.convert(v.format,v.colorSpace),Vt=r.convert(v.type),qt=S(v.internalFormat,Ot,Vt,v.normalized,v.colorSpace),k=v.isVideoTexture!==!0,dt=ht.__version===void 0||j===!0,rt=it.dataReady,yt=E(v,mt);Ft(n.TEXTURE_CUBE_MAP,v);let bt;if(vt){k&&dt&&e.texStorage2D(n.TEXTURE_CUBE_MAP,yt,qt,mt.width,mt.height);for(let lt=0;lt<6;lt++){bt=_t[lt].mipmaps;for(let Bt=0;Bt<bt.length;Bt++){let Et=bt[Bt];v.format!==On?Ot!==null?k?rt&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Bt,0,0,Et.width,Et.height,Ot,Et.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Bt,qt,Et.width,Et.height,0,Et.data):Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):k?rt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Bt,0,0,Et.width,Et.height,Ot,Vt,Et.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Bt,qt,Et.width,Et.height,0,Ot,Vt,Et.data)}}}else{if(bt=v.mipmaps,k&&dt){bt.length>0&&yt++;let lt=de(_t[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,yt,qt,lt.width,lt.height)}for(let lt=0;lt<6;lt++)if(At){k?rt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,0,0,_t[lt].width,_t[lt].height,Ot,Vt,_t[lt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,qt,_t[lt].width,_t[lt].height,0,Ot,Vt,_t[lt].data);for(let Bt=0;Bt<bt.length;Bt++){let pe=bt[Bt].image[lt].image;k?rt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Bt+1,0,0,pe.width,pe.height,Ot,Vt,pe.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Bt+1,qt,pe.width,pe.height,0,Ot,Vt,pe.data)}}else{k?rt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,0,0,Ot,Vt,_t[lt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,qt,Ot,Vt,_t[lt]);for(let Bt=0;Bt<bt.length;Bt++){let Et=bt[Bt];k?rt&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Bt+1,0,0,Ot,Vt,Et.image[lt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Bt+1,qt,Ot,Vt,Et.image[lt])}}}m(v)&&A(n.TEXTURE_CUBE_MAP),ht.__version=it.version,v.onUpdate&&v.onUpdate(v)}I.__version=v.version}function gt(I,v,q,j,it,ht){let pt=r.convert(q.format,q.colorSpace),st=r.convert(q.type),ot=S(q.internalFormat,pt,st,q.normalized,q.colorSpace),vt=i.get(v),At=i.get(q);if(At.__renderTarget=v,!vt.__hasExternalTextures){let _t=Math.max(1,v.width>>ht),mt=Math.max(1,v.height>>ht);it===n.TEXTURE_3D||it===n.TEXTURE_2D_ARRAY?e.texImage3D(it,ht,ot,_t,mt,v.depth,0,pt,st,null):e.texImage2D(it,ht,ot,_t,mt,0,pt,st,null)}e.bindFramebuffer(n.FRAMEBUFFER,I),Fe(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,j,it,At.__webglTexture,0,Re(v)):(it===n.TEXTURE_2D||it>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&it<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,j,it,At.__webglTexture,ht),e.bindFramebuffer(n.FRAMEBUFFER,null)}function te(I,v,q){if(n.bindRenderbuffer(n.RENDERBUFFER,I),v.depthBuffer){let j=v.depthTexture,it=j&&j.isDepthTexture?j.type:null,ht=w(v.stencilBuffer,it),pt=v.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;Fe(v)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Re(v),ht,v.width,v.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,Re(v),ht,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,ht,v.width,v.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,pt,n.RENDERBUFFER,I)}else{let j=v.textures;for(let it=0;it<j.length;it++){let ht=j[it],pt=r.convert(ht.format,ht.colorSpace),st=r.convert(ht.type),ot=S(ht.internalFormat,pt,st,ht.normalized,ht.colorSpace);Fe(v)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Re(v),ot,v.width,v.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,Re(v),ot,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,ot,v.width,v.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Xe(I,v,q){let j=v.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(n.FRAMEBUFFER,I),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let it=i.get(v.depthTexture);if(it.__renderTarget=v,(!it.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),j){if(it.__webglInit===void 0&&(it.__webglInit=!0,v.depthTexture.addEventListener("dispose",C)),it.__webglTexture===void 0){it.__webglTexture=n.createTexture(),e.bindTexture(n.TEXTURE_CUBE_MAP,it.__webglTexture),Ft(n.TEXTURE_CUBE_MAP,v.depthTexture);let vt=r.convert(v.depthTexture.format),At=r.convert(v.depthTexture.type),_t;v.depthTexture.format===hi?_t=n.DEPTH_COMPONENT24:v.depthTexture.format===Yi&&(_t=n.DEPTH24_STENCIL8);for(let mt=0;mt<6;mt++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,_t,v.width,v.height,0,vt,At,null)}}else J(v.depthTexture,0);let ht=it.__webglTexture,pt=Re(v),st=j?n.TEXTURE_CUBE_MAP_POSITIVE_X+q:n.TEXTURE_2D,ot=v.depthTexture.format===Yi?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(v.depthTexture.format===hi)Fe(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ot,st,ht,0,pt):n.framebufferTexture2D(n.FRAMEBUFFER,ot,st,ht,0);else if(v.depthTexture.format===Yi)Fe(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ot,st,ht,0,pt):n.framebufferTexture2D(n.FRAMEBUFFER,ot,st,ht,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function re(I){let v=i.get(I),q=I.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==I.depthTexture){let j=I.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),j){let it=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,j.removeEventListener("dispose",it)};j.addEventListener("dispose",it),v.__depthDisposeCallback=it}v.__boundDepthTexture=j}if(I.depthTexture&&!v.__autoAllocateDepthBuffer)if(q)for(let j=0;j<6;j++)Xe(v.__webglFramebuffer[j],I,j);else{let j=I.texture.mipmaps;j&&j.length>0?Xe(v.__webglFramebuffer[0],I,0):Xe(v.__webglFramebuffer,I,0)}else if(q){v.__webglDepthbuffer=[];for(let j=0;j<6;j++)if(e.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[j]),v.__webglDepthbuffer[j]===void 0)v.__webglDepthbuffer[j]=n.createRenderbuffer(),te(v.__webglDepthbuffer[j],I,!1);else{let it=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ht=v.__webglDepthbuffer[j];n.bindRenderbuffer(n.RENDERBUFFER,ht),n.framebufferRenderbuffer(n.FRAMEBUFFER,it,n.RENDERBUFFER,ht)}}else{let j=I.texture.mipmaps;if(j&&j.length>0?e.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=n.createRenderbuffer(),te(v.__webglDepthbuffer,I,!1);else{let it=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ht=v.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ht),n.framebufferRenderbuffer(n.FRAMEBUFFER,it,n.RENDERBUFFER,ht)}}e.bindFramebuffer(n.FRAMEBUFFER,null)}function le(I,v,q){let j=i.get(I);v!==void 0&&gt(j.__webglFramebuffer,I,I.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),q!==void 0&&re(I)}function fe(I){let v=I.texture,q=i.get(I),j=i.get(v);I.addEventListener("dispose",y);let it=I.textures,ht=I.isWebGLCubeRenderTarget===!0,pt=it.length>1;if(pt||(j.__webglTexture===void 0&&(j.__webglTexture=n.createTexture()),j.__version=v.version,a.memory.textures++),ht){q.__webglFramebuffer=[];for(let st=0;st<6;st++)if(v.mipmaps&&v.mipmaps.length>0){q.__webglFramebuffer[st]=[];for(let ot=0;ot<v.mipmaps.length;ot++)q.__webglFramebuffer[st][ot]=n.createFramebuffer()}else q.__webglFramebuffer[st]=n.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){q.__webglFramebuffer=[];for(let st=0;st<v.mipmaps.length;st++)q.__webglFramebuffer[st]=n.createFramebuffer()}else q.__webglFramebuffer=n.createFramebuffer();if(pt)for(let st=0,ot=it.length;st<ot;st++){let vt=i.get(it[st]);vt.__webglTexture===void 0&&(vt.__webglTexture=n.createTexture(),a.memory.textures++)}if(I.samples>0&&Fe(I)===!1){q.__webglMultisampledFramebuffer=n.createFramebuffer(),q.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let st=0;st<it.length;st++){let ot=it[st];q.__webglColorRenderbuffer[st]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,q.__webglColorRenderbuffer[st]);let vt=r.convert(ot.format,ot.colorSpace),At=r.convert(ot.type),_t=S(ot.internalFormat,vt,At,ot.normalized,ot.colorSpace,I.isXRRenderTarget===!0),mt=Re(I);n.renderbufferStorageMultisample(n.RENDERBUFFER,mt,_t,I.width,I.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+st,n.RENDERBUFFER,q.__webglColorRenderbuffer[st])}n.bindRenderbuffer(n.RENDERBUFFER,null),I.depthBuffer&&(q.__webglDepthRenderbuffer=n.createRenderbuffer(),te(q.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ht){e.bindTexture(n.TEXTURE_CUBE_MAP,j.__webglTexture),Ft(n.TEXTURE_CUBE_MAP,v);for(let st=0;st<6;st++)if(v.mipmaps&&v.mipmaps.length>0)for(let ot=0;ot<v.mipmaps.length;ot++)gt(q.__webglFramebuffer[st][ot],I,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+st,ot);else gt(q.__webglFramebuffer[st],I,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+st,0);m(v)&&A(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(pt){for(let st=0,ot=it.length;st<ot;st++){let vt=it[st],At=i.get(vt),_t=n.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(_t=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(_t,At.__webglTexture),Ft(_t,vt),gt(q.__webglFramebuffer,I,vt,n.COLOR_ATTACHMENT0+st,_t,0),m(vt)&&A(_t)}e.unbindTexture()}else{let st=n.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(st=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(st,j.__webglTexture),Ft(st,v),v.mipmaps&&v.mipmaps.length>0)for(let ot=0;ot<v.mipmaps.length;ot++)gt(q.__webglFramebuffer[ot],I,v,n.COLOR_ATTACHMENT0,st,ot);else gt(q.__webglFramebuffer,I,v,n.COLOR_ATTACHMENT0,st,0);m(v)&&A(st),e.unbindTexture()}I.depthBuffer&&re(I)}function Jt(I){let v=I.textures;for(let q=0,j=v.length;q<j;q++){let it=v[q];if(m(it)){let ht=P(I),pt=i.get(it).__webglTexture;e.bindTexture(ht,pt),A(ht),e.unbindTexture()}}}let Me=[],Ze=[];function sn(I){if(I.samples>0){if(Fe(I)===!1){let v=I.textures,q=I.width,j=I.height,it=n.COLOR_BUFFER_BIT,ht=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,pt=i.get(I),st=v.length>1;if(st)for(let vt=0;vt<v.length;vt++)e.bindFramebuffer(n.FRAMEBUFFER,pt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+vt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,pt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+vt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,pt.__webglMultisampledFramebuffer);let ot=I.texture.mipmaps;ot&&ot.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,pt.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,pt.__webglFramebuffer);for(let vt=0;vt<v.length;vt++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(it|=n.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(it|=n.STENCIL_BUFFER_BIT)),st){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,pt.__webglColorRenderbuffer[vt]);let At=i.get(v[vt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,At,0)}n.blitFramebuffer(0,0,q,j,0,0,q,j,it,n.NEAREST),l===!0&&(Me.length=0,Ze.length=0,Me.push(n.COLOR_ATTACHMENT0+vt),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&(Me.push(ht),Ze.push(ht),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Ze)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Me))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),st)for(let vt=0;vt<v.length;vt++){e.bindFramebuffer(n.FRAMEBUFFER,pt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+vt,n.RENDERBUFFER,pt.__webglColorRenderbuffer[vt]);let At=i.get(v[vt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,pt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+vt,n.TEXTURE_2D,At,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,pt.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&l){let v=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[v])}}}function Re(I){return Math.min(s.maxSamples,I.samples)}function Fe(I){let v=i.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function W(I){let v=a.render.frame;f.get(I)!==v&&(f.set(I,v),I.update())}function je(I,v){let q=I.colorSpace,j=I.format,it=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||q!==cr&&q!==Ci&&(he.getTransfer(q)===be?(j!==On||it!==Rn)&&Xt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Yt("WebGLTextures: Unsupported texture color space:",q)),v}function de(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=z,this.resetTextureUnits=_,this.getTextureUnits=p,this.setTextureUnits=N,this.setTexture2D=J,this.setTexture2DArray=Z,this.setTexture3D=tt,this.setTextureCube=Q,this.rebindTextures=le,this.setupRenderTarget=fe,this.updateRenderTargetMipmap=Jt,this.updateMultisampleRenderTarget=sn,this.setupDepthRenderbuffer=re,this.setupFrameBufferTexture=gt,this.useMultisampledRTT=Fe,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function rg(n,t){function e(i,s=Ci){let r,a=he.getTransfer(s);if(i===Rn)return n.UNSIGNED_BYTE;if(i===ja)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Qa)return n.UNSIGNED_SHORT_5_5_5_1;if(i===$l)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Kl)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Zl)return n.BYTE;if(i===Jl)return n.SHORT;if(i===Vs)return n.UNSIGNED_SHORT;if(i===Ka)return n.INT;if(i===ti)return n.UNSIGNED_INT;if(i===Wn)return n.FLOAT;if(i===ei)return n.HALF_FLOAT;if(i===jl)return n.ALPHA;if(i===Ql)return n.RGB;if(i===On)return n.RGBA;if(i===hi)return n.DEPTH_COMPONENT;if(i===Yi)return n.DEPTH_STENCIL;if(i===tc)return n.RED;if(i===to)return n.RED_INTEGER;if(i===Zi)return n.RG;if(i===eo)return n.RG_INTEGER;if(i===no)return n.RGBA_INTEGER;if(i===Rr||i===Ir||i===Pr||i===Lr)if(a===be)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Rr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Ir)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Pr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Lr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Rr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Ir)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Pr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Lr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===io||i===so||i===ro||i===ao)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===io)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===so)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===ro)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===ao)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===oo||i===lo||i===co||i===ho||i===uo||i===Dr||i===fo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===oo||i===lo)return a===be?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===co)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===ho)return r.COMPRESSED_R11_EAC;if(i===uo)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Dr)return r.COMPRESSED_RG11_EAC;if(i===fo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===po||i===mo||i===go||i===xo||i===_o||i===yo||i===vo||i===Mo||i===bo||i===So||i===wo||i===To||i===Ao||i===Eo)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===po)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===mo)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===go)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===xo)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===_o)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===yo)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===vo)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Mo)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===bo)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===So)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===wo)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===To)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ao)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Eo)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Co||i===Ro||i===Io)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Co)return a===be?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Ro)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Io)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Po||i===Lo||i===Nr||i===Do)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Po)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Lo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Nr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Do)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Gs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var ag=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,og=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Tc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Mr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new un({vertexShader:ag,fragmentShader:og,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ke(new br(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ac=class extends ui{constructor(t,e){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,f=null,x=null,h=null,d=null,g=null,M=typeof XRWebGLBinding<"u",u=new Tc,m={},A=e.getContextAttributes(),P=null,S=null,w=[],E=[],C=new ce,y=null,T=null,L=new En;L.viewport=new ye;let O=new En;O.viewport=new ye;let U=[L,O],_=new Xa,p=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(et){let at=w[et];return at===void 0&&(at=new Ns,w[et]=at),at.getTargetRaySpace()},this.getControllerGrip=function(et){let at=w[et];return at===void 0&&(at=new Ns,w[et]=at),at.getGripSpace()},this.getHand=function(et){let at=w[et];return at===void 0&&(at=new Ns,w[et]=at),at.getHandSpace()};function z(et){let at=E.indexOf(et.inputSource);if(at===-1)return;let Mt=w[at];Mt!==void 0&&(Mt.update(et.inputSource,et.frame,c||a),Mt.dispatchEvent({type:et.type,data:et.inputSource}))}function B(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",J);for(let et=0;et<w.length;et++){let at=E[et];at!==null&&(E[et]=null,w[et].disconnect(at))}p=null,N=null,u.reset();for(let et in m)delete m[et];if(t.setRenderTarget(P),d=null,h=null,x=null,s=null,S=null,Tt.stop(),i.isPresenting=!1,t.setPixelRatio(y),t.setSize(C.width,C.height,!1),T!==null){let et=T.camera;et.fov=T.fov,et.zoom=T.zoom,et.updateProjectionMatrix(),T=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(et){r=et,i.isPresenting===!0&&Xt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(et){o=et,i.isPresenting===!0&&Xt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(et){c=et},this.getBaseLayer=function(){return h!==null?h:d},this.getBinding=function(){return x===null&&M&&(x=new XRWebGLBinding(s,e)),x},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(et){if(s=et,s!==null){if(P=t.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",B),s.addEventListener("inputsourceschange",J),A.xrCompatible!==!0&&await e.makeXRCompatible(),y=t.getPixelRatio(),t.getSize(C),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let Mt=null,Nt=null,gt=null;A.depth&&(gt=A.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Mt=A.stencil?Yi:hi,Nt=A.stencil?Gs:ti);let te={colorFormat:e.RGBA8,depthFormat:gt,scaleFactor:r};x=this.getBinding(),h=x.createProjectionLayer(te),s.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),S=new Cn(h.textureWidth,h.textureHeight,{format:On,type:Rn,depthTexture:new Vi(h.textureWidth,h.textureHeight,Nt,void 0,void 0,void 0,void 0,void 0,void 0,Mt),stencilBuffer:A.stencil,colorSpace:t.outputColorSpace,samples:A.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let Mt={antialias:A.antialias,alpha:!0,depth:A.depth,stencil:A.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,Mt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),S=new Cn(d.framebufferWidth,d.framebufferHeight,{format:On,type:Rn,colorSpace:t.outputColorSpace,stencilBuffer:A.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Tt.setContext(s),Tt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return u.getDepthTexture()};function J(et){for(let at=0;at<et.removed.length;at++){let Mt=et.removed[at],Nt=E.indexOf(Mt);Nt>=0&&(E[Nt]=null,w[Nt].disconnect(Mt))}for(let at=0;at<et.added.length;at++){let Mt=et.added[at],Nt=E.indexOf(Mt);if(Nt===-1){for(let te=0;te<w.length;te++)if(te>=E.length){E.push(Mt),Nt=te;break}else if(E[te]===null){E[te]=Mt,Nt=te;break}if(Nt===-1)break}let gt=w[Nt];gt&&gt.connect(Mt)}}let Z=new Y,tt=new Y;function Q(et,at,Mt){Z.setFromMatrixPosition(at.matrixWorld),tt.setFromMatrixPosition(Mt.matrixWorld);let Nt=Z.distanceTo(tt),gt=at.projectionMatrix.elements,te=Mt.projectionMatrix.elements,Xe=gt[14]/(gt[10]-1),re=gt[14]/(gt[10]+1),le=(gt[9]+1)/gt[5],fe=(gt[9]-1)/gt[5],Jt=(gt[8]-1)/gt[0],Me=(te[8]+1)/te[0],Ze=Xe*Jt,sn=Xe*Me,Re=Nt/(-Jt+Me),Fe=Re*-Jt;if(at.matrixWorld.decompose(et.position,et.quaternion,et.scale),et.translateX(Fe),et.translateZ(Re),et.matrixWorld.compose(et.position,et.quaternion,et.scale),et.matrixWorldInverse.copy(et.matrixWorld).invert(),gt[10]===-1)et.projectionMatrix.copy(at.projectionMatrix),et.projectionMatrixInverse.copy(at.projectionMatrixInverse);else{let W=Xe+Re,je=re+Re,de=Ze-Fe,I=sn+(Nt-Fe),v=le*re/je*W,q=fe*re/je*W;et.projectionMatrix.makePerspective(de,I,v,q,W,je),et.projectionMatrixInverse.copy(et.projectionMatrix).invert()}}function ut(et,at){at===null?et.matrixWorld.copy(et.matrix):et.matrixWorld.multiplyMatrices(at.matrixWorld,et.matrix),et.matrixWorldInverse.copy(et.matrixWorld).invert()}this.updateCamera=function(et){if(s===null)return;let at=et.near,Mt=et.far;u.texture!==null&&(u.depthNear>0&&(at=u.depthNear),u.depthFar>0&&(Mt=u.depthFar)),_.near=O.near=L.near=at,_.far=O.far=L.far=Mt,(p!==_.near||N!==_.far)&&(s.updateRenderState({depthNear:_.near,depthFar:_.far}),p=_.near,N=_.far),_.layers.mask=et.layers.mask|6,L.layers.mask=_.layers.mask&-5,O.layers.mask=_.layers.mask&-3;let Nt=et.parent,gt=_.cameras;ut(_,Nt);for(let te=0;te<gt.length;te++)ut(gt[te],Nt);gt.length===2?Q(_,L,O):_.projectionMatrix.copy(L.projectionMatrix),T===null&&et.isPerspectiveCamera&&(T={camera:et,fov:et.fov,zoom:et.zoom}),ft(et,_,Nt)};function ft(et,at,Mt){Mt===null?et.matrix.copy(at.matrixWorld):(et.matrix.copy(Mt.matrixWorld),et.matrix.invert(),et.matrix.multiply(at.matrixWorld)),et.matrix.decompose(et.position,et.quaternion,et.scale),et.updateMatrixWorld(!0),et.projectionMatrix.copy(at.projectionMatrix),et.projectionMatrixInverse.copy(at.projectionMatrixInverse),et.isPerspectiveCamera&&(et.fov=wa*2*Math.atan(1/et.projectionMatrix.elements[5]),et.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(h===null&&d===null))return l},this.setFoveation=function(et){l=et,h!==null&&(h.fixedFoveation=et),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=et)},this.hasDepthSensing=function(){return u.texture!==null},this.getDepthSensingMesh=function(){return u.getMesh(_)},this.getCameraTexture=function(et){return m[et]};let Ht=null;function Ft(et,at){if(f=at.getViewerPose(c||a),g=at,f!==null){let Mt=f.views;d!==null&&(t.setRenderTargetFramebuffer(S,d.framebuffer),t.setRenderTarget(S));let Nt=!1;Mt.length!==_.cameras.length&&(_.cameras.length=0,Nt=!0);for(let re=0;re<Mt.length;re++){let le=Mt[re],fe=null;if(d!==null)fe=d.getViewport(le);else{let Me=x.getViewSubImage(h,le);fe=Me.viewport,re===0&&(t.setRenderTargetTextures(S,Me.colorTexture,Me.depthStencilTexture),t.setRenderTarget(S))}let Jt=U[re];Jt===void 0&&(Jt=new En,Jt.layers.enable(re),Jt.viewport=new ye,U[re]=Jt),Jt.matrix.fromArray(le.transform.matrix),Jt.matrix.decompose(Jt.position,Jt.quaternion,Jt.scale),Jt.projectionMatrix.fromArray(le.projectionMatrix),Jt.projectionMatrixInverse.copy(Jt.projectionMatrix).invert(),Jt.viewport.set(fe.x,fe.y,fe.width,fe.height),re===0&&(_.matrix.copy(Jt.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),Nt===!0&&_.cameras.push(Jt)}let gt=s.enabledFeatures;if(gt&&gt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&M){x=i.getBinding();let re=x.getDepthInformation(Mt[0]);re&&re.isValid&&re.texture&&u.init(re,s.renderState)}if(gt&&gt.includes("camera-access")&&M){t.state.unbindTexture(),x=i.getBinding();for(let re=0;re<Mt.length;re++){let le=Mt[re].camera;if(le){let fe=m[le];fe||(fe=new Mr,m[le]=fe);let Jt=x.getCameraImage(le);fe.sourceTexture=Jt}}}}for(let Mt=0;Mt<w.length;Mt++){let Nt=E[Mt],gt=w[Mt];Nt!==null&&gt!==void 0&&gt.update(Nt,at,c||a)}Ht&&Ht(et,at),at.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:at}),g=null}let Tt=new gu;Tt.setAnimationLoop(Ft),this.setAnimationLoop=function(et){Ht=et},this.dispose=function(){}}},lg=new Qt,bu=new $t;bu.set(-1,0,0,0,1,0,0,0,1);function cg(n,t){function e(u,m){u.matrixAutoUpdate===!0&&u.updateMatrix(),m.value.copy(u.matrix)}function i(u,m){m.color.getRGB(u.fogColor.value,ic(n)),m.isFog?(u.fogNear.value=m.near,u.fogFar.value=m.far):m.isFogExp2&&(u.fogDensity.value=m.density)}function s(u,m,A,P,S){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(u,m):m.isMeshLambertMaterial?(r(u,m),m.envMap&&(u.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(u,m),x(u,m)):m.isMeshPhongMaterial?(r(u,m),f(u,m),m.envMap&&(u.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(u,m),h(u,m),m.isMeshPhysicalMaterial&&d(u,m,S)):m.isMeshMatcapMaterial?(r(u,m),g(u,m)):m.isMeshDepthMaterial?r(u,m):m.isMeshDistanceMaterial?(r(u,m),M(u,m)):m.isMeshNormalMaterial?r(u,m):m.isLineBasicMaterial?(a(u,m),m.isLineDashedMaterial&&o(u,m)):m.isPointsMaterial?l(u,m,A,P):m.isSpriteMaterial?c(u,m):m.isShadowMaterial?(u.color.value.copy(m.color),u.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(u,m){u.opacity.value=m.opacity,m.color&&u.diffuse.value.copy(m.color),m.emissive&&u.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(u.map.value=m.map,e(m.map,u.mapTransform)),m.alphaMap&&(u.alphaMap.value=m.alphaMap,e(m.alphaMap,u.alphaMapTransform)),m.bumpMap&&(u.bumpMap.value=m.bumpMap,e(m.bumpMap,u.bumpMapTransform),u.bumpScale.value=m.bumpScale,m.side===dn&&(u.bumpScale.value*=-1)),m.normalMap&&(u.normalMap.value=m.normalMap,e(m.normalMap,u.normalMapTransform),u.normalScale.value.copy(m.normalScale),m.side===dn&&u.normalScale.value.negate()),m.displacementMap&&(u.displacementMap.value=m.displacementMap,e(m.displacementMap,u.displacementMapTransform),u.displacementScale.value=m.displacementScale,u.displacementBias.value=m.displacementBias),m.emissiveMap&&(u.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,u.emissiveMapTransform)),m.specularMap&&(u.specularMap.value=m.specularMap,e(m.specularMap,u.specularMapTransform)),m.alphaTest>0&&(u.alphaTest.value=m.alphaTest);let A=t.get(m),P=A.envMap,S=A.envMapRotation;P&&(u.envMap.value=P,u.envMapRotation.value.setFromMatrix4(lg.makeRotationFromEuler(S)).transpose(),P.isCubeTexture&&P.isRenderTargetTexture===!1&&u.envMapRotation.value.premultiply(bu),u.reflectivity.value=m.reflectivity,u.ior.value=m.ior,u.refractionRatio.value=m.refractionRatio),m.lightMap&&(u.lightMap.value=m.lightMap,u.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,u.lightMapTransform)),m.aoMap&&(u.aoMap.value=m.aoMap,u.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,u.aoMapTransform))}function a(u,m){u.diffuse.value.copy(m.color),u.opacity.value=m.opacity,m.map&&(u.map.value=m.map,e(m.map,u.mapTransform))}function o(u,m){u.dashSize.value=m.dashSize,u.totalSize.value=m.dashSize+m.gapSize,u.scale.value=m.scale}function l(u,m,A,P){u.diffuse.value.copy(m.color),u.opacity.value=m.opacity,u.size.value=m.size*A,u.scale.value=P*.5,m.map&&(u.map.value=m.map,e(m.map,u.uvTransform)),m.alphaMap&&(u.alphaMap.value=m.alphaMap,e(m.alphaMap,u.alphaMapTransform)),m.alphaTest>0&&(u.alphaTest.value=m.alphaTest)}function c(u,m){u.diffuse.value.copy(m.color),u.opacity.value=m.opacity,u.rotation.value=m.rotation,m.map&&(u.map.value=m.map,e(m.map,u.mapTransform)),m.alphaMap&&(u.alphaMap.value=m.alphaMap,e(m.alphaMap,u.alphaMapTransform)),m.alphaTest>0&&(u.alphaTest.value=m.alphaTest)}function f(u,m){u.specular.value.copy(m.specular),u.shininess.value=Math.max(m.shininess,1e-4)}function x(u,m){m.gradientMap&&(u.gradientMap.value=m.gradientMap)}function h(u,m){u.metalness.value=m.metalness,m.metalnessMap&&(u.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,u.metalnessMapTransform)),u.roughness.value=m.roughness,m.roughnessMap&&(u.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,u.roughnessMapTransform)),m.envMap&&(u.envMapIntensity.value=m.envMapIntensity)}function d(u,m,A){u.ior.value=m.ior,m.sheen>0&&(u.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),u.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(u.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,u.sheenColorMapTransform)),m.sheenRoughnessMap&&(u.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,u.sheenRoughnessMapTransform))),m.clearcoat>0&&(u.clearcoat.value=m.clearcoat,u.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(u.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,u.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(u.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,u.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(u.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,u.clearcoatNormalMapTransform),u.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===dn&&u.clearcoatNormalScale.value.negate())),m.dispersion>0&&(u.dispersion.value=m.dispersion),m.retroreflectivity>0&&(u.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(u.iridescence.value=m.iridescence,u.iridescenceIOR.value=m.iridescenceIOR,u.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],u.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(u.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,u.iridescenceMapTransform)),m.iridescenceThicknessMap&&(u.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,u.iridescenceThicknessMapTransform))),m.transmission>0&&(u.transmission.value=m.transmission,u.transmissionSamplerMap.value=A.texture,u.transmissionSamplerSize.value.set(A.width,A.height),m.transmissionMap&&(u.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,u.transmissionMapTransform)),u.thickness.value=m.thickness,m.thicknessMap&&(u.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,u.thicknessMapTransform)),u.attenuationDistance.value=m.attenuationDistance,u.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(u.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(u.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,u.anisotropyMapTransform))),u.specularIntensity.value=m.specularIntensity,u.specularColor.value.copy(m.specularColor),m.specularColorMap&&(u.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,u.specularColorMapTransform)),m.specularIntensityMap&&(u.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,u.specularIntensityMapTransform))}function g(u,m){m.matcap&&(u.matcap.value=m.matcap)}function M(u,m){let A=t.get(m).light;u.referencePosition.value.setFromMatrixPosition(A.matrixWorld),u.nearDistance.value=A.shadow.camera.near,u.farDistance.value=A.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function hg(n,t,e,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(S,w){let E=w.program;i.uniformBlockBinding(S,E)}function c(S,w){let E=s[S.id];E===void 0&&(u(S),E=f(S),s[S.id]=E,S.addEventListener("dispose",A));let C=w.program;i.updateUBOMapping(S,C);let y=t.render.frame;r[S.id]!==y&&(h(S),r[S.id]=y)}function f(S){let w=x();S.__bindingPointIndex=w;let E=n.createBuffer(),C=S.__size,y=S.usage;return n.bindBuffer(n.UNIFORM_BUFFER,E),n.bufferData(n.UNIFORM_BUFFER,C,y),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,w,E),E}function x(){for(let S=0;S<o;S++)if(a.indexOf(S)===-1)return a.push(S),S;return Yt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(S){let w=s[S.id],E=S.uniforms,C=S.__cache;n.bindBuffer(n.UNIFORM_BUFFER,w);for(let y=0,T=E.length;y<T;y++){let L=E[y];if(Array.isArray(L))for(let O=0,U=L.length;O<U;O++)d(L[O],y,O,C);else d(L,y,0,C)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(S,w,E,C){if(M(S,w,E,C)===!0){let y=S.__offset,T=S.value;if(Array.isArray(T)){let L=0;for(let O=0;O<T.length;O++){let U=T[O],_=m(U);g(U,S.__data,L),typeof U!="number"&&typeof U!="boolean"&&!U.isMatrix3&&!ArrayBuffer.isView(U)&&(L+=_.storage/Float32Array.BYTES_PER_ELEMENT)}}else g(T,S.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,y,S.__data)}}function g(S,w,E){typeof S=="number"||typeof S=="boolean"?w[0]=S:S.isMatrix3?(w[0]=S.elements[0],w[1]=S.elements[1],w[2]=S.elements[2],w[3]=0,w[4]=S.elements[3],w[5]=S.elements[4],w[6]=S.elements[5],w[7]=0,w[8]=S.elements[6],w[9]=S.elements[7],w[10]=S.elements[8],w[11]=0):ArrayBuffer.isView(S)?w.set(new S.constructor(S.buffer,S.byteOffset,w.length)):S.toArray(w,E)}function M(S,w,E,C){let y=S.value,T=w+"_"+E;if(C[T]===void 0)return typeof y=="number"||typeof y=="boolean"?C[T]=y:ArrayBuffer.isView(y)?C[T]=y.slice():C[T]=y.clone(),!0;{let L=C[T];if(typeof y=="number"||typeof y=="boolean"){if(L!==y)return C[T]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(L.equals(y)===!1)return L.copy(y),!0}}return!1}function u(S){let w=S.uniforms,E=0,C=16;for(let T=0,L=w.length;T<L;T++){let O=Array.isArray(w[T])?w[T]:[w[T]];for(let U=0,_=O.length;U<_;U++){let p=O[U],N=Array.isArray(p.value)?p.value:[p.value];for(let z=0,B=N.length;z<B;z++){let J=N[z],Z=m(J),tt=E%C,Q=tt%Z.boundary,ut=tt+Q;E+=Q,ut!==0&&C-ut<Z.storage&&(E+=C-ut),p.__data=new Float32Array(Z.storage/Float32Array.BYTES_PER_ELEMENT),p.__offset=E,E+=Z.storage}}}let y=E%C;return y>0&&(E+=C-y),S.__size=E,S.__cache={},this}function m(S){let w={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(w.boundary=4,w.storage=4):S.isVector2?(w.boundary=8,w.storage=8):S.isVector3||S.isColor?(w.boundary=16,w.storage=12):S.isVector4?(w.boundary=16,w.storage=16):S.isMatrix3?(w.boundary=48,w.storage=48):S.isMatrix4?(w.boundary=64,w.storage=64):S.isTexture?Xt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(w.boundary=16,w.storage=S.byteLength):Xt("WebGLRenderer: Unsupported uniform value type.",S),w}function A(S){let w=S.target;w.removeEventListener("dispose",A);let E=a.indexOf(w.__bindingPointIndex);a.splice(E,1),n.deleteBuffer(s[w.id]),delete s[w.id],delete r[w.id]}function P(){for(let S in s)n.deleteBuffer(s[S]);a=[],s={},r={}}return{bind:l,update:c,dispose:P}}var ug=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),mi=null;function dg(){return mi===null&&(mi=new _r(ug,16,16,Zi,ei),mi.name="DFG_LUT",mi.minFilter=hn,mi.magFilter=hn,mi.wrapS=li,mi.wrapT=li,mi.generateMipmaps=!1,mi.needsUpdate=!0),mi}var Vo=class{constructor(t={}){let{canvas:e=Vh(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:x=!1,reversedDepthBuffer:h=!1,outputBufferType:d=Rn}=t;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;let M=d,u=new Set([no,eo,to]),m=new Set([Rn,ti,Vs,Gs,ja,Qa]),A=new Uint32Array(4),P=new Int32Array(4),S=new Y,w=null,E=null,C=[],y=[],T=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=jn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let L=this,O=!1,U=null,_=null,p=null,N=null;this._outputColorSpace=tn;let z=0,B=0,J=null,Z=-1,tt=null,Q=new ye,ut=new ye,ft=null,Ht=new ae(0),Ft=0,Tt=e.width,et=e.height,at=1,Mt=null,Nt=null,gt=new ye(0,0,Tt,et),te=new ye(0,0,Tt,et),Xe=!1,re=new Us,le=!1,fe=!1,Jt=new Qt,Me=new Y,Ze=new ye,sn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Re=!1;function Fe(){return J===null?at:1}let W=i;function je(b,H){return e.getContext(b,H)}let de,I,v,q,j,it,ht,pt,st,ot,vt,At,_t,mt,Ot,Vt,qt,k,dt,rt,yt,bt,lt;try{let b={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:f,failIfMajorPerformanceCaveat:x};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"186"}`),e.addEventListener("webglcontextlost",pe,!1),e.addEventListener("webglcontextrestored",me,!1),e.addEventListener("webglcontextcreationerror",bn,!1),W===null){let H="webgl2";if(W=je(H,b),W===null)throw je(H)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Bt()}catch(b){throw e.removeEventListener("webglcontextlost",pe,!1),e.removeEventListener("webglcontextrestored",me,!1),e.removeEventListener("webglcontextcreationerror",bn,!1),Yt("WebGLRenderer: "+b.message),b}function Bt(){de=new ym(W),de.init(),yt=new rg(W,de),I=new cm(W,de,t,yt),v=new ig(W,de),I.reversedDepthBuffer&&h&&v.buffers.depth.setReversed(!0),_=W.createFramebuffer(),p=W.createFramebuffer(),N=W.createFramebuffer(),q=new bm(W),j=new H0,it=new sg(W,de,v,j,I,yt,q),ht=new _m(L),pt=new Sd(W),bt=new om(W,pt),st=new vm(W,pt,q,bt),ot=new wm(W,st,pt,bt,q),k=new Sm(W,I,it),Ot=new hm(j),vt=new G0(L,ht,de,I,bt,Ot),At=new cg(L,j),_t=new X0,mt=new K0(de),qt=new am(L,ht,v,ot,g,l),Vt=new ng(L,ot,I),lt=new hg(W,q,I,v),dt=new lm(W,de,q),rt=new Mm(W,de,q),q.programs=vt.programs,L.capabilities=I,L.extensions=de,L.properties=j,L.renderLists=_t,L.shadowMap=Vt,L.state=v,L.info=q}M!==Rn&&(T=new Am(M,e.width,e.height,o,s,r));let Et=new Ac(L,W);this.xr=Et,this.getContext=function(){return W},this.getContextAttributes=function(){return W.getContextAttributes()},this.forceContextLoss=function(){let b=de.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){let b=de.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return at},this.setPixelRatio=function(b){b!==void 0&&(at=b,this.setSize(Tt,et,!1))},this.getSize=function(b){return b.set(Tt,et)},this.setSize=function(b,H,nt=!0){if(Et.isPresenting){Xt("WebGLRenderer: Can't change size while VR device is presenting.");return}Tt=b,et=H,e.width=Math.floor(b*at),e.height=Math.floor(H*at),nt===!0&&(e.style.width=b+"px",e.style.height=H+"px"),T!==null&&T.setSize(e.width,e.height),this.setViewport(0,0,b,H)},this.getDrawingBufferSize=function(b){return b.set(Tt*at,et*at).floor()},this.setDrawingBufferSize=function(b,H,nt){Tt=b,et=H,at=nt,e.width=Math.floor(b*nt),e.height=Math.floor(H*nt),this.setViewport(0,0,b,H)},this.setEffects=function(b){if(M===Rn){Yt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(b){for(let H=0;H<b.length;H++)if(b[H].isOutputPass===!0){Xt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}T.setEffects(b||[])},this.getCurrentViewport=function(b){return b.copy(Q)},this.getViewport=function(b){return b.copy(gt)},this.setViewport=function(b,H,nt,K){b.isVector4?gt.set(b.x,b.y,b.z,b.w):gt.set(b,H,nt,K),v.viewport(Q.copy(gt).multiplyScalar(at).round())},this.getScissor=function(b){return b.copy(te)},this.setScissor=function(b,H,nt,K){b.isVector4?te.set(b.x,b.y,b.z,b.w):te.set(b,H,nt,K),v.scissor(ut.copy(te).multiplyScalar(at).round())},this.getScissorTest=function(){return Xe},this.setScissorTest=function(b){v.setScissorTest(Xe=b)},this.setOpaqueSort=function(b){Mt=b},this.setTransparentSort=function(b){Nt=b},this.getClearColor=function(b){return b.copy(qt.getClearColor())},this.setClearColor=function(){qt.setClearColor(...arguments)},this.getClearAlpha=function(){return qt.getClearAlpha()},this.setClearAlpha=function(){qt.setClearAlpha(...arguments)},this.clear=function(b=!0,H=!0,nt=!0){let K=0;if(b){let X=!1;if(J!==null){let V=J.texture.format;X=u.has(V)}if(X){let V=J.texture.type,Rt=m.has(V),xt=qt.getClearColor(),It=qt.getClearAlpha(),Dt=xt.r,Kt=xt.g,ee=xt.b;Rt?(A[0]=Dt,A[1]=Kt,A[2]=ee,A[3]=It,W.clearBufferuiv(W.COLOR,0,A)):(P[0]=Dt,P[1]=Kt,P[2]=ee,P[3]=It,W.clearBufferiv(W.COLOR,0,P))}else K|=W.COLOR_BUFFER_BIT}H&&(K|=W.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),nt&&(K|=W.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),K!==0&&W.clear(K)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(b){b.setRenderer(this),U=b},this.dispose=function(){e.removeEventListener("webglcontextlost",pe,!1),e.removeEventListener("webglcontextrestored",me,!1),e.removeEventListener("webglcontextcreationerror",bn,!1),qt.dispose(),_t.dispose(),mt.dispose(),j.dispose(),ht.dispose(),ot.dispose(),bt.dispose(),lt.dispose(),vt.dispose(),Et.dispose(),Et.removeEventListener("sessionstart",Qs),Et.removeEventListener("sessionend",Gr),yi.stop()};function pe(b){b.preventDefault(),nc("WebGLRenderer: Context Lost."),O=!0}function me(){nc("WebGLRenderer: Context Restored."),O=!1;let b=q.autoReset,H=Vt.enabled,nt=Vt.autoUpdate,K=Vt.needsUpdate,X=Vt.type;Bt(),q.autoReset=b,Vt.enabled=H,Vt.autoUpdate=nt,Vt.needsUpdate=K,Vt.type=X}function bn(b){Yt("WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Sn(b){let H=b.target;H.removeEventListener("dispose",Sn),jo(H)}function jo(b){Ln(b),j.remove(b)}function Ln(b){let H=j.get(b).programs;H!==void 0&&(H.forEach(function(nt){vt.releaseProgram(nt)}),b.isShaderMaterial&&vt.releaseShaderCache(b))}this.renderBufferDirect=function(b,H,nt,K,X,V){H===null&&(H=sn);let Rt=X.isMesh&&X.matrixWorld.determinantAffine()<0,xt=ai(b,H,nt,K,X);v.setMaterial(K,Rt);let It=nt.index,Dt=1;if(K.wireframe===!0){if(It=st.getWireframeAttribute(nt),It===void 0)return;Dt=2}let Kt=nt.drawRange,ee=nt.attributes.position,Lt=Kt.start*Dt,ge=(Kt.start+Kt.count)*Dt;V!==null&&(Lt=Math.max(Lt,V.start*Dt),ge=Math.min(ge,(V.start+V.count)*Dt)),It!==null?(Lt=Math.max(Lt,0),ge=Math.min(ge,It.count)):ee!=null&&(Lt=Math.max(Lt,0),ge=Math.min(ge,ee.count));let Ue=ge-Lt;if(Ue<0||Ue===1/0)return;bt.setup(X,K,xt,nt,It);let Ae,Te=dt;if(It!==null&&(Ae=pt.get(It),Te=rt,Te.setIndex(Ae)),X.isMesh)K.wireframe===!0?(v.setLineWidth(K.wireframeLinewidth*Fe()),Te.setMode(W.LINES)):Te.setMode(W.TRIANGLES);else if(X.isLine){let Ie=K.linewidth;Ie===void 0&&(Ie=1),v.setLineWidth(Ie*Fe()),X.isLineSegments?Te.setMode(W.LINES):X.isLineLoop?Te.setMode(W.LINE_LOOP):Te.setMode(W.LINE_STRIP)}else X.isPoints?Te.setMode(W.POINTS):X.isSprite&&Te.setMode(W.TRIANGLES);if(X.isBatchedMesh)if(de.get("WEBGL_multi_draw"))Te.renderMultiDraw(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount);else{let Ie=X._multiDrawStarts,Ct=X._multiDrawCounts,Qe=X._multiDrawCount,ne=It?pt.get(It).bytesPerElement:1,Pe=j.get(K).currentProgram.getUniforms();for(let wn=0;wn<Qe;wn++)Pe.setValue(W,"_gl_DrawID",wn),Te.render(Ie[wn]/ne,Ct[wn])}else if(X.isInstancedMesh)Te.renderInstances(Lt,Ue,X.count);else if(nt.isInstancedBufferGeometry){let Ie=nt._maxInstanceCount!==void 0?nt._maxInstanceCount:1/0,Ct=Math.min(nt.instanceCount,Ie);Te.renderInstances(Lt,Ue,Ct)}else Te.render(Lt,Ue)};function Li(b,H,nt,K){U!==null&&b.isNodeMaterial&&U.setObject(K,b),le===!0&&Ot.setState(b,nt,!1),b.transparent===!0&&b.side===fi&&b.forceSinglePass===!1?(b.side=dn,b.needsUpdate=!0,yn(b,H,K),b.side=Xi,b.needsUpdate=!0,yn(b,H,K),b.side=fi):yn(b,H,K)}this.compile=function(b,H,nt=null){nt===null&&(nt=b),U!==null&&U.renderStart(b,H,nt),E=mt.get(nt),E.init(H),y.push(E),nt.traverseVisible(function(X){X.isLight&&X.layers.test(H.layers)&&(E.pushLight(X),X.castShadow&&E.pushShadow(X))}),b!==nt&&b.traverseVisible(function(X){X.isLight&&X.layers.test(H.layers)&&(E.pushLight(X),X.castShadow&&E.pushShadow(X))}),E.setupLights(),U!==null&&U.updateLights(E.state.lightsArray),fe=this.localClippingEnabled,le=Ot.init(this.clippingPlanes,fe),le===!0&&Ot.setGlobalState(this.clippingPlanes,H),U!==null&&Vt.render(E.state.shadowsArray,nt,H);let K=new Set;return b.traverse(function(X){if(!(X.isMesh||X.isPoints||X.isLine||X.isSprite))return;let V=X.material;if(V)if(Array.isArray(V))for(let Rt=0;Rt<V.length;Rt++){let xt=V[Rt];Li(xt,nt,H,X),K.add(xt)}else Li(V,nt,H,X),K.add(V)}),E=y.pop(),U!==null&&U.renderEnd(),K},this.compileAsync=function(b,H,nt=null){let K=this.compile(b,H,nt);return new Promise(X=>{function V(){if(K.forEach(function(Rt){let It=j.get(Rt).currentProgram;(It===void 0||It.isReady())&&K.delete(Rt)}),K.size===0){X(b);return}setTimeout(V,10)}de.get("KHR_parallel_shader_compile")!==null?V():setTimeout(V,10)})};let Dn=null;function Vn(b){Dn&&Dn(b)}function Qs(){yi.stop()}function Gr(){yi.start()}let yi=new gu;yi.setAnimationLoop(Vn),typeof self<"u"&&yi.setContext(self),this.setAnimationLoop=function(b){Dn=b,Et.setAnimationLoop(b),b===null?yi.stop():yi.start()},Et.addEventListener("sessionstart",Qs),Et.addEventListener("sessionend",Gr),this.render=function(b,H){if(H!==void 0&&H.isCamera!==!0){Yt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(O===!0)return;U!==null&&U.renderStart(b,H);let nt=Et.enabled===!0&&Et.isPresenting===!0,K=T!==null&&(J===null||nt)&&T.begin(L,J);if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),Et.enabled===!0&&Et.isPresenting===!0&&(T===null||T.isCompositing()===!1)&&(Et.cameraAutoUpdate===!0&&Et.updateCamera(H),H=Et.getCamera()),b.isScene===!0&&b.onBeforeRender(L,b,H,J),E=mt.get(b,y.length),E.init(H),E.state.textureUnits=it.getTextureUnits(),y.push(E),Jt.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),re.setFromProjectionMatrix(Jt,$n,H.reversedDepth),fe=this.localClippingEnabled,le=Ot.init(this.clippingPlanes,fe),w=_t.get(b,C.length),w.init(),C.push(w),Et.enabled===!0&&Et.isPresenting===!0){let Rt=L.xr.getDepthSensingMesh();Rt!==null&&Hr(Rt,H,-1/0,L.sortObjects)}Hr(b,H,0,L.sortObjects),w.finish(),U!==null&&U.updateLights(E.state.lightsArray),L.sortObjects===!0&&w.sort(Mt,Nt),Re=Et.enabled===!1||Et.isPresenting===!1||Et.hasDepthSensing()===!1,Re&&qt.addToRenderList(w,b),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),le===!0&&Ot.beginShadows();let X=E.state.shadowsArray;if(Vt.render(X,b,H),le===!0&&Ot.endShadows(),(K&&T.hasRenderPass())===!1){let Rt=w.opaque,xt=w.transmissive;if(E.setupLights(),H.isArrayCamera){let It=H.cameras;if(xt.length>0)for(let Dt=0,Kt=It.length;Dt<Kt;Dt++){let ee=It[Dt];si(Rt,xt,b,ee)}Re&&qt.render(b);for(let Dt=0,Kt=It.length;Dt<Kt;Dt++){let ee=It[Dt];fs(w,b,ee,ee.viewport)}}else xt.length>0&&si(Rt,xt,b,H),Re&&qt.render(b),fs(w,b,H)}J!==null&&B===0&&(it.updateMultisampleRenderTarget(J),it.updateRenderTargetMipmap(J)),K&&T.end(L),b.isScene===!0&&b.onAfterRender(L,b,H),bt.resetDefaultState(),Z=-1,tt=null,y.pop(),y.length>0?(E=y[y.length-1],it.setTextureUnits(E.state.textureUnits),le===!0&&Ot.setGlobalState(L.clippingPlanes,E.state.camera)):E=null,C.pop(),C.length>0?w=C[C.length-1]:w=null,U!==null&&U.renderEnd()};function Hr(b,H,nt,K){if(b.visible===!1)return;if(b.layers.test(H.layers)){if(b.isGroup)nt=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(H);else if(b.isLightProbeGrid)E.pushLightProbeGrid(b);else if(b.isLight)E.pushLight(b),b.castShadow&&E.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||b.intersectsFrustum(re)){K&&Ze.setFromMatrixPosition(b.matrixWorld).applyMatrix4(Jt);let Rt=ot.update(b),xt=b.material;xt.visible&&w.push(b,Rt,xt,nt,Ze.z,null,H)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||b.intersectsFrustum(re))){let Rt=ot.update(b),xt=b.material;if(K&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),Ze.copy(b.boundingSphere.center)):(Rt.boundingSphere===null&&Rt.computeBoundingSphere(),Ze.copy(Rt.boundingSphere.center)),Ze.applyMatrix4(b.matrixWorld).applyMatrix4(Jt)),Array.isArray(xt)){let It=Rt.groups;for(let Dt=0,Kt=It.length;Dt<Kt;Dt++){let ee=It[Dt],Lt=xt[ee.materialIndex];Lt&&Lt.visible&&w.push(b,Rt,Lt,nt,Ze.z,ee,H)}}else xt.visible&&w.push(b,Rt,xt,nt,Ze.z,null,H)}}let V=b.children;for(let Rt=0,xt=V.length;Rt<xt;Rt++)Hr(V[Rt],H,nt,K)}function fs(b,H,nt,K){let{opaque:X,transmissive:V,transparent:Rt}=b;E.setupLightsView(nt),le===!0&&Ot.setGlobalState(L.clippingPlanes,nt),K&&v.viewport(Q.copy(K)),X.length>0&&ri(X,H,nt),V.length>0&&ri(V,H,nt),Rt.length>0&&ri(Rt,H,nt),v.buffers.depth.setTest(!0),v.buffers.depth.setMask(!0),v.buffers.color.setMask(!0),v.setPolygonOffset(!1)}function si(b,H,nt,K){if((nt.isScene===!0?nt.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[K.id]===void 0){let Lt=de.has("EXT_color_buffer_half_float")||de.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[K.id]=new Cn(1,1,{generateMipmaps:!0,type:Lt?ei:Rn,minFilter:Qn,samples:Math.max(4,I.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:he.workingColorSpace})}let V=E.state.transmissionRenderTarget[K.id],Rt=K.viewport||Q;V.setSize(Rt.z*L.transmissionResolutionScale,Rt.w*L.transmissionResolutionScale);let xt=L.getRenderTarget(),It=L.getActiveCubeFace(),Dt=L.getActiveMipmapLevel();L.setRenderTarget(V),L.getClearColor(Ht),Ft=L.getClearAlpha(),Ft<1&&L.setClearColor(16777215,.5),L.clear(),Re&&qt.render(nt);let Kt=L.toneMapping;L.toneMapping=jn;let ee=K.viewport;if(K.viewport!==void 0&&(K.viewport=void 0),E.setupLightsView(K),le===!0&&Ot.setGlobalState(L.clippingPlanes,K),ri(b,nt,K),it.updateMultisampleRenderTarget(V),it.updateRenderTargetMipmap(V),de.has("WEBGL_multisampled_render_to_texture")===!1){let Lt=!1;for(let ge=0,Ue=H.length;ge<Ue;ge++){let Ae=H[ge],{object:Te,geometry:Ie,material:Ct,group:Qe}=Ae;if(Ct.side===fi&&Te.layers.test(K.layers)){let ne=Ct.side;Ct.side=dn,Ct.needsUpdate=!0,Qo(Te,nt,K,Ie,Ct,Qe),Ct.side=ne,Ct.needsUpdate=!0,Lt=!0}}Lt===!0&&(it.updateMultisampleRenderTarget(V),it.updateRenderTargetMipmap(V))}L.setRenderTarget(xt,It,Dt),L.setClearColor(Ht,Ft),ee!==void 0&&(K.viewport=ee),L.toneMapping=Kt}function ri(b,H,nt){let K=H.isScene===!0?H.overrideMaterial:null;for(let X=0,V=b.length;X<V;X++){let Rt=b[X],{object:xt,geometry:It,group:Dt}=Rt,Kt=Rt.material;Kt.allowOverride===!0&&K!==null&&(Kt=K),xt.layers.test(nt.layers)&&Qo(xt,H,nt,It,Kt,Dt)}}function Qo(b,H,nt,K,X,V){U!==null&&X.isNodeMaterial&&U.setObject(b,X),b.onBeforeRender(L,H,nt,K,X,V),b.modelViewMatrix.multiplyMatrices(nt.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),X.onBeforeRender(L,H,nt,K,b,V),X.transparent===!0&&X.side===fi&&X.forceSinglePass===!1?(X.side=dn,X.needsUpdate=!0,L.renderBufferDirect(nt,H,K,X,b,V),X.side=Xi,X.needsUpdate=!0,L.renderBufferDirect(nt,H,K,X,b,V),X.side=fi):L.renderBufferDirect(nt,H,K,X,b,V),b.onAfterRender(L,H,nt,K,X,V)}function yn(b,H,nt){H.isScene!==!0&&(H=sn);let K=j.get(b),X=E.state.lights,V=E.state.shadowsArray,Rt=X.state.version,xt=vt.getParameters(b,X.state,V,H,nt,E.state.lightProbeGridArray),It=vt.getProgramCacheKey(xt),Dt=K.programs;K.environment=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?H.environment:null,K.fog=H.fog;let Kt=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap;K.envMap=ht.get(b.envMap||K.environment,Kt),K.envMapRotation=K.environment!==null&&b.envMap===null?H.environmentRotation:b.envMapRotation,Dt===void 0&&(b.addEventListener("dispose",Sn),Dt=new Map,K.programs=Dt);let ee=Dt.get(It);if(ee!==void 0){if(K.currentProgram===ee&&K.lightsStateVersion===Rt)return Wr(b,xt),ee}else xt.uniforms=vt.getUniforms(b),U!==null&&b.isNodeMaterial&&U.build(b,nt,xt),b.onBeforeCompile(xt,L),ee=vt.acquireProgram(xt,It),Dt.set(It,ee),K.uniforms=xt.uniforms;let Lt=K.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Lt.clippingPlanes=Ot.uniform),Wr(b,xt),K.needsLights=ps(b),K.lightsStateVersion=Rt,K.needsLights&&(Lt.ambientLightColor.value=X.state.ambient,Lt.lightProbe.value=X.state.probe,Lt.sunLights.value=X.state.sun,Lt.sunLightShadows.value=X.state.sunShadow,Lt.directionalLights.value=X.state.directional,Lt.directionalLightShadows.value=X.state.directionalShadow,Lt.spotLights.value=X.state.spot,Lt.spotLightShadows.value=X.state.spotShadow,Lt.rectAreaLights.value=X.state.rectArea,Lt.ltc_1.value=X.state.rectAreaLTC1,Lt.ltc_2.value=X.state.rectAreaLTC2,Lt.pointLights.value=X.state.point,Lt.pointLightShadows.value=X.state.pointShadow,Lt.hemisphereLights.value=X.state.hemi,Lt.sunShadowMatrix.value=X.state.sunShadowMatrix,Lt.sunShadowCascade.value=X.state.sunShadowCascade,Lt.directionalShadowMatrix.value=X.state.directionalShadowMatrix,Lt.spotLightMatrix.value=X.state.spotLightMatrix,Lt.spotLightMap.value=X.state.spotLightMap,Lt.pointShadowMatrix.value=X.state.pointShadowMatrix),K.lightProbeGrid=E.state.lightProbeGridArray.length>0,K.currentProgram=ee,K.uniformsList=null,ee}function Ce(b){if(b.uniformsList===null){let H=b.currentProgram.getUniforms();b.uniformsList=qs.seqWithValue(H.seq,b.uniforms)}return b.uniformsList}function Wr(b,H){let nt=j.get(b);nt.outputColorSpace=H.outputColorSpace,nt.batching=H.batching,nt.batchingColor=H.batchingColor,nt.instancing=H.instancing,nt.instancingColor=H.instancingColor,nt.instancingMorph=H.instancingMorph,nt.skinning=H.skinning,nt.morphTargets=H.morphTargets,nt.morphNormals=H.morphNormals,nt.morphColors=H.morphColors,nt.morphTargetsCount=H.morphTargetsCount,nt.numClippingPlanes=H.numClippingPlanes,nt.numIntersection=H.numClipIntersection,nt.vertexAlphas=H.vertexAlphas,nt.vertexTangents=H.vertexTangents,nt.toneMapping=H.toneMapping}function tl(b,H){if(b.length===0)return null;if(b.length===1)return b[0].texture!==null?b[0]:null;S.setFromMatrixPosition(H.matrixWorld);for(let nt=0,K=b.length;nt<K;nt++){let X=b[nt];if(X.texture!==null&&X.boundingBox.containsPoint(S))return X}return null}function ai(b,H,nt,K,X){H.isScene!==!0&&(H=sn),it.resetTextureUnits();let V=H.fog,Rt=K.isMeshStandardMaterial||K.isMeshLambertMaterial||K.isMeshPhongMaterial?H.environment:null,xt=J===null?L.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:he.workingColorSpace,It=K.isMeshStandardMaterial||K.isMeshLambertMaterial&&!K.envMap||K.isMeshPhongMaterial&&!K.envMap,Dt=ht.get(K.envMap||Rt,It),Kt=K.vertexColors===!0&&!!nt.attributes.color&&nt.attributes.color.itemSize===4,ee=!!nt.attributes.tangent&&(!!K.normalMap||K.anisotropy>0),Lt=!!nt.morphAttributes.position,ge=!!nt.morphAttributes.normal,Ue=!!nt.morphAttributes.color,Ae=jn;K.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(Ae=L.toneMapping);let Te=nt.morphAttributes.position||nt.morphAttributes.normal||nt.morphAttributes.color,Ie=Te!==void 0?Te.length:0,Ct=j.get(K),Qe=E.state.lights;if(le===!0&&(fe===!0||b!==tt)){let $=b===tt&&K.id===Z;Ot.setState(K,b,$)}let ne=!1;K.version===Ct.__version?(Ct.needsLights&&Ct.lightsStateVersion!==Qe.state.version||Ct.outputColorSpace!==xt||X.isBatchedMesh&&Ct.batching===!1||!X.isBatchedMesh&&Ct.batching===!0||X.isBatchedMesh&&Ct.batchingColor===!0&&X._colorsTexture===null||X.isBatchedMesh&&Ct.batchingColor===!1&&X._colorsTexture!==null||X.isInstancedMesh&&Ct.instancing===!1||!X.isInstancedMesh&&Ct.instancing===!0||X.isSkinnedMesh&&Ct.skinning===!1||!X.isSkinnedMesh&&Ct.skinning===!0||X.isInstancedMesh&&Ct.instancingColor===!0&&X.instanceColor===null||X.isInstancedMesh&&Ct.instancingColor===!1&&X.instanceColor!==null||X.isInstancedMesh&&Ct.instancingMorph===!0&&X.morphTexture===null||X.isInstancedMesh&&Ct.instancingMorph===!1&&X.morphTexture!==null||Ct.envMap!==Dt||K.fog===!0&&Ct.fog!==V||Ct.numClippingPlanes!==void 0&&(Ct.numClippingPlanes!==Ot.numPlanes||Ct.numIntersection!==Ot.numIntersection)||Ct.vertexAlphas!==Kt||Ct.vertexTangents!==ee||Ct.morphTargets!==Lt||Ct.morphNormals!==ge||Ct.morphColors!==Ue||Ct.toneMapping!==Ae||Ct.morphTargetsCount!==Ie||!!Ct.lightProbeGrid!=E.state.lightProbeGridArray.length>0)&&(ne=!0):(ne=!0,Ct.__version=K.version);let Pe=Ct.currentProgram;ne===!0&&(Pe=yn(K,H,X),U&&K.isNodeMaterial&&U.onUpdateProgram(K,Pe,Ct));let wn=!1,Xn=!1,vi=!1,R=Pe.getUniforms(),D=Ct.uniforms;if(v.useProgram(Pe.program)&&(wn=!0,Xn=!0,vi=!0),K.id!==Z&&(Z=K.id,Xn=!0),Ct.needsLights){let $=tl(E.state.lightProbeGridArray,X);Ct.lightProbeGrid!==$&&(Ct.lightProbeGrid=$,Xn=!0)}if(wn||tt!==b){v.buffers.depth.getReversed()&&b.reversedDepth!==!0&&(b._reversedDepth=!0,b.updateProjectionMatrix()),R.setValue(W,"projectionMatrix",b.projectionMatrix),R.setValue(W,"viewMatrix",b.matrixWorldInverse);let ct=R.map.cameraPosition;ct!==void 0&&ct.setValue(W,Me.setFromMatrixPosition(b.matrixWorld)),I.logarithmicDepthBuffer&&R.setValue(W,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(K.isMeshPhongMaterial||K.isMeshToonMaterial||K.isMeshLambertMaterial||K.isMeshBasicMaterial||K.isMeshStandardMaterial||K.isShaderMaterial)&&R.setValue(W,"isOrthographic",b.isOrthographicCamera===!0),tt!==b&&(tt=b,Xn=!0,vi=!0)}if(Ct.needsLights&&(Qe.state.sunShadowMap.length>0&&R.setValue(W,"sunShadowMap",Qe.state.sunShadowMap,it),Qe.state.directionalShadowMap.length>0&&R.setValue(W,"directionalShadowMap",Qe.state.directionalShadowMap,it),Qe.state.spotShadowMap.length>0&&R.setValue(W,"spotShadowMap",Qe.state.spotShadowMap,it),Qe.state.pointShadowMap.length>0&&R.setValue(W,"pointShadowMap",Qe.state.pointShadowMap,it)),X.isSkinnedMesh){R.setOptional(W,X,"bindMatrix"),R.setOptional(W,X,"bindMatrixInverse");let $=X.skeleton;$&&($.boneTexture===null&&$.computeBoneTexture(),R.setValue(W,"boneTexture",$.boneTexture,it))}X.isBatchedMesh&&(R.setOptional(W,X,"batchingTexture"),R.setValue(W,"batchingTexture",X._matricesTexture,it),R.setOptional(W,X,"batchingIdTexture"),R.setValue(W,"batchingIdTexture",X._indirectTexture,it),R.setOptional(W,X,"batchingColorTexture"),X._colorsTexture!==null&&R.setValue(W,"batchingColorTexture",X._colorsTexture,it));let F=nt.morphAttributes;if((F.position!==void 0||F.normal!==void 0||F.color!==void 0)&&k.update(X,nt,Pe),(Xn||Ct.receiveShadow!==X.receiveShadow)&&(Ct.receiveShadow=X.receiveShadow,R.setValue(W,"receiveShadow",X.receiveShadow)),(K.isMeshStandardMaterial||K.isMeshLambertMaterial||K.isMeshPhongMaterial)&&K.envMap===null&&H.environment!==null&&(D.envMapIntensity.value=H.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=dg()),Xn){if(R.setValue(W,"toneMappingExposure",L.toneMappingExposure),Ct.needsLights&&tr(D,vi),V&&K.fog===!0&&At.refreshFogUniforms(D,V),At.refreshMaterialUniforms(D,K,at,et,E.state.transmissionRenderTarget[b.id]),Ct.needsLights&&Ct.lightProbeGrid){let $=Ct.lightProbeGrid;D.probesSH.value=$.texture,D.probesMin.value.copy($.boundingBox.min),D.probesMax.value.copy($.boundingBox.max),D.probesResolution.value.copy($.resolution)}qs.upload(W,Ce(Ct),D,it)}if(K.isShaderMaterial&&K.uniformsNeedUpdate===!0&&(qs.upload(W,Ce(Ct),D,it),K.uniformsNeedUpdate=!1),K.isSpriteMaterial&&R.setValue(W,"center",X.center),R.setValue(W,"modelViewMatrix",X.modelViewMatrix),R.setValue(W,"normalMatrix",X.normalMatrix),R.setValue(W,"modelMatrix",X.matrixWorld),K.uniformsGroups!==void 0){let $=K.uniformsGroups;for(let ct=0,wt=$.length;ct<wt;ct++){let Pt=$[ct];lt.update(Pt,Pe),lt.bind(Pt,Pe)}}return Pe}function tr(b,H){b.ambientLightColor.needsUpdate=H,b.lightProbe.needsUpdate=H,b.sunLights.needsUpdate=H,b.sunLightShadows.needsUpdate=H,b.directionalLights.needsUpdate=H,b.directionalLightShadows.needsUpdate=H,b.pointLights.needsUpdate=H,b.pointLightShadows.needsUpdate=H,b.spotLights.needsUpdate=H,b.spotLightShadows.needsUpdate=H,b.rectAreaLights.needsUpdate=H,b.hemisphereLights.needsUpdate=H}function ps(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return z},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(b,H,nt){let K=j.get(b);K.__autoAllocateDepthBuffer=b.resolveDepthBuffer===!1,K.__autoAllocateDepthBuffer===!1&&(K.__useRenderToTexture=!1),j.get(b.texture).__webglTexture=H,j.get(b.depthTexture).__webglTexture=K.__autoAllocateDepthBuffer?void 0:nt,K.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(b,H){let nt=j.get(b);nt.__webglFramebuffer=H,nt.__useDefaultFramebuffer=H===void 0},this.setRenderTarget=function(b,H=0,nt=0){J=b,z=H,B=nt;let K=null,X=!1,V=!1;if(b){let xt=j.get(b);if(xt.__useDefaultFramebuffer!==void 0){v.bindFramebuffer(W.FRAMEBUFFER,xt.__webglFramebuffer),Q.copy(b.viewport),ut.copy(b.scissor),ft=b.scissorTest,v.viewport(Q),v.scissor(ut),v.setScissorTest(ft),Z=-1;return}else if(xt.__webglFramebuffer===void 0)it.setupRenderTarget(b);else if(xt.__hasExternalTextures)it.rebindTextures(b,j.get(b.texture).__webglTexture,j.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){let Kt=b.depthTexture;if(xt.__boundDepthTexture!==Kt){if(Kt!==null&&j.has(Kt)&&(b.width!==Kt.image.width||b.height!==Kt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");it.setupDepthRenderbuffer(b)}}let It=b.texture;(It.isData3DTexture||It.isDataArrayTexture||It.isCompressedArrayTexture)&&(V=!0);let Dt=j.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Dt[H])?K=Dt[H][nt]:K=Dt[H],X=!0):b.samples>0&&it.useMultisampledRTT(b)===!1?K=j.get(b).__webglMultisampledFramebuffer:Array.isArray(Dt)?K=Dt[nt]:K=Dt,Q.copy(b.viewport),ut.copy(b.scissor),ft=b.scissorTest}else Q.copy(gt).multiplyScalar(at).floor(),ut.copy(te).multiplyScalar(at).floor(),ft=Xe;if(nt!==0&&(K=_),v.bindFramebuffer(W.FRAMEBUFFER,K)&&v.drawBuffers(b,K),v.viewport(Q),v.scissor(ut),v.setScissorTest(ft),X){let xt=j.get(b.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_CUBE_MAP_POSITIVE_X+H,xt.__webglTexture,nt)}else if(V){let xt=H;for(let It=0;It<b.textures.length;It++){let Dt=j.get(b.textures[It]);W.framebufferTextureLayer(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0+It,Dt.__webglTexture,nt,xt)}}else if(b!==null&&nt!==0){let xt=j.get(b.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,xt.__webglTexture,nt)}Z=-1};function er(b){let H=j.get(b);return(H.__readFormat!==b.format||H.__readType!==b.type)&&(H.__readFormat=b.format,H.__readType=b.type,H.__formatReadable=I.textureFormatReadable(b.format),H.__typeReadable=I.textureTypeReadable(b.type)),H}this.readRenderTargetPixels=function(b,H,nt,K,X,V,Rt,xt=0){if(!(b&&b.isWebGLRenderTarget)){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let It=j.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Rt!==void 0&&(It=It[Rt]),It){v.bindFramebuffer(W.FRAMEBUFFER,It);try{let Dt=b.textures[xt],Kt=Dt.format,ee=Dt.type;b.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+xt);let Lt=er(Dt);if(Lt.__formatReadable===!1){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Lt.__typeReadable===!1){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=b.width-K&&nt>=0&&nt<=b.height-X&&W.readPixels(H,nt,K,X,yt.convert(Kt),yt.convert(ee),V)}finally{let Dt=J!==null?j.get(J).__webglFramebuffer:null;v.bindFramebuffer(W.FRAMEBUFFER,Dt)}}},this.readRenderTargetPixelsAsync=async function(b,H,nt,K,X,V,Rt,xt=0){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let It=j.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Rt!==void 0&&(It=It[Rt]),It)if(H>=0&&H<=b.width-K&&nt>=0&&nt<=b.height-X){v.bindFramebuffer(W.FRAMEBUFFER,It);let Dt=b.textures[xt],Kt=Dt.format,ee=Dt.type;b.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+xt);let Lt=er(Dt);if(Lt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Lt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ge=W.createBuffer();W.bindBuffer(W.PIXEL_PACK_BUFFER,ge),W.bufferData(W.PIXEL_PACK_BUFFER,V.byteLength,W.STREAM_READ),W.readPixels(H,nt,K,X,yt.convert(Kt),yt.convert(ee),0),W.bindBuffer(W.PIXEL_PACK_BUFFER,null);let Ue=J!==null?j.get(J).__webglFramebuffer:null;v.bindFramebuffer(W.FRAMEBUFFER,Ue);let Ae=W.fenceSync(W.SYNC_GPU_COMMANDS_COMPLETE,0);return W.flush(),await Hh(W,Ae,4),W.bindBuffer(W.PIXEL_PACK_BUFFER,ge),W.getBufferSubData(W.PIXEL_PACK_BUFFER,0,V),W.bindBuffer(W.PIXEL_PACK_BUFFER,null),W.deleteBuffer(ge),W.deleteSync(Ae),V}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(b,H=null,nt=0){let K=Math.pow(2,-nt),X=Math.floor(b.image.width*K),V=Math.floor(b.image.height*K),Rt=H!==null?H.x:0,xt=H!==null?H.y:0;it.setTexture2D(b,0),W.copyTexSubImage2D(W.TEXTURE_2D,nt,0,0,Rt,xt,X,V),v.unbindTexture()},this.copyTextureToTexture=function(b,H,nt=null,K=null,X=0,V=0){let Rt,xt,It,Dt,Kt,ee,Lt,ge,Ue,Ae=b.isCompressedTexture?b.mipmaps[V]:b.image;if(nt!==null)Rt=nt.max.x-nt.min.x,xt=nt.max.y-nt.min.y,It=nt.isBox3?nt.max.z-nt.min.z:1,Dt=nt.min.x,Kt=nt.min.y,ee=nt.isBox3?nt.min.z:0;else{let D=Math.pow(2,-X);Rt=Math.floor(Ae.width*D),xt=Math.floor(Ae.height*D),b.isDataArrayTexture?It=Ae.depth:b.isData3DTexture?It=Math.floor(Ae.depth*D):It=1,Dt=0,Kt=0,ee=0}K!==null?(Lt=K.x,ge=K.y,Ue=K.z):(Lt=0,ge=0,Ue=0);let Te=yt.convert(H.format),Ie=yt.convert(H.type),Ct;H.isData3DTexture?(it.setTexture3D(H,0),Ct=W.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(it.setTexture2DArray(H,0),Ct=W.TEXTURE_2D_ARRAY):(it.setTexture2D(H,0),Ct=W.TEXTURE_2D),v.activeTexture(W.TEXTURE0),v.pixelStorei(W.UNPACK_FLIP_Y_WEBGL,H.flipY),v.pixelStorei(W.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),v.pixelStorei(W.UNPACK_ALIGNMENT,H.unpackAlignment);let Qe=v.getParameter(W.UNPACK_ROW_LENGTH),ne=v.getParameter(W.UNPACK_IMAGE_HEIGHT),Pe=v.getParameter(W.UNPACK_SKIP_PIXELS),wn=v.getParameter(W.UNPACK_SKIP_ROWS),Xn=v.getParameter(W.UNPACK_SKIP_IMAGES);v.pixelStorei(W.UNPACK_ROW_LENGTH,Ae.width),v.pixelStorei(W.UNPACK_IMAGE_HEIGHT,Ae.height),v.pixelStorei(W.UNPACK_SKIP_PIXELS,Dt),v.pixelStorei(W.UNPACK_SKIP_ROWS,Kt),v.pixelStorei(W.UNPACK_SKIP_IMAGES,ee);let vi=b.isDataArrayTexture||b.isData3DTexture,R=H.isDataArrayTexture||H.isData3DTexture;if(b.isDepthTexture){let D=j.get(b),F=j.get(H),$=j.get(D.__renderTarget),ct=j.get(F.__renderTarget);v.bindFramebuffer(W.READ_FRAMEBUFFER,$.__webglFramebuffer),v.bindFramebuffer(W.DRAW_FRAMEBUFFER,ct.__webglFramebuffer);for(let wt=0;wt<It;wt++)vi&&(W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,j.get(b).__webglTexture,X,ee+wt),W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,j.get(H).__webglTexture,V,Ue+wt)),W.blitFramebuffer(Dt,Kt,Rt,xt,Lt,ge,Rt,xt,W.DEPTH_BUFFER_BIT,W.NEAREST);v.bindFramebuffer(W.READ_FRAMEBUFFER,null),v.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else if(X!==0||b.isRenderTargetTexture||j.has(b)){let D=j.get(b),F=j.get(H);v.bindFramebuffer(W.READ_FRAMEBUFFER,p),v.bindFramebuffer(W.DRAW_FRAMEBUFFER,N);for(let $=0;$<It;$++)vi?W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,D.__webglTexture,X,ee+$):W.framebufferTexture2D(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,D.__webglTexture,X),R?W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,F.__webglTexture,V,Ue+$):W.framebufferTexture2D(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,F.__webglTexture,V),X!==0?W.blitFramebuffer(Dt,Kt,Rt,xt,Lt,ge,Rt,xt,W.COLOR_BUFFER_BIT,W.NEAREST):R?W.copyTexSubImage3D(Ct,V,Lt,ge,Ue+$,Dt,Kt,Rt,xt):W.copyTexSubImage2D(Ct,V,Lt,ge,Dt,Kt,Rt,xt);v.bindFramebuffer(W.READ_FRAMEBUFFER,null),v.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else R?b.isDataTexture||b.isData3DTexture?W.texSubImage3D(Ct,V,Lt,ge,Ue,Rt,xt,It,Te,Ie,Ae.data):H.isCompressedArrayTexture?W.compressedTexSubImage3D(Ct,V,Lt,ge,Ue,Rt,xt,It,Te,Ae.data):W.texSubImage3D(Ct,V,Lt,ge,Ue,Rt,xt,It,Te,Ie,Ae):b.isDataTexture?W.texSubImage2D(W.TEXTURE_2D,V,Lt,ge,Rt,xt,Te,Ie,Ae.data):b.isCompressedTexture?W.compressedTexSubImage2D(W.TEXTURE_2D,V,Lt,ge,Ae.width,Ae.height,Te,Ae.data):W.texSubImage2D(W.TEXTURE_2D,V,Lt,ge,Rt,xt,Te,Ie,Ae);v.pixelStorei(W.UNPACK_ROW_LENGTH,Qe),v.pixelStorei(W.UNPACK_IMAGE_HEIGHT,ne),v.pixelStorei(W.UNPACK_SKIP_PIXELS,Pe),v.pixelStorei(W.UNPACK_SKIP_ROWS,wn),v.pixelStorei(W.UNPACK_SKIP_IMAGES,Xn),V===0&&H.generateMipmaps&&W.generateMipmap(Ct),v.unbindTexture()},this.initRenderTarget=function(b){j.get(b).__webglFramebuffer===void 0&&it.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?it.setTextureCube(b,0):b.isData3DTexture?it.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?it.setTexture2DArray(b,0):it.setTexture2D(b,0),v.unbindTexture()},this.resetState=function(){z=0,B=0,J=null,v.reset(),bt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return $n}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=he._getDrawingBufferColorSpace(t),e.unpackColorSpace=he._getUnpackColorSpace()}};var xn=(n=0,t=0,e=0)=>new Y(n,t,e),Ec={},Wo=n=>Array.isArray(n)?n:Ec[n]??(Ec[n]=new ae(n).toArray()),Zs=(n,t,e)=>(n=Wo(n),t=Wo(t),[0,1,2].map(i=>n[i]+(t[i]-n[i])*e)),xe=(n,t=0,e=1)=>Math.min(e,Math.max(t,n)),He=(n,t,e)=>(e=xe((e-n)/(t-n)),e*e*(3-2*e)),fg=(n,t,e,i,s)=>.5*(2*t+(e-n)*s+(2*n-5*t+4*e-i)*s*s+(3*t-n-3*e+i)*s*s*s);function Xo(n,t){let e=n.length-1,i=Math.min(e-1,Math.floor(t*e)),s=t*e-i,r=a=>n[xe(a,0,e)];return n[0].map((a,o)=>fg(r(i-1)[o],r(i)[o],r(i+1)[o],r(i+2)[o],s))}var xi=class{constructor(){this.p=[],this.n=[],this.c=[],this.t=[],this.d=[],this.i=[],this.oi=[],this.m=new Qt,this.stack=[],this.room=-1,this.line=!0,this.skin=null,this.si=[],this.sw=[]}push(t=0,e=0,i=0,s=0,r=0,a=0,o=1){this.stack.push(this.m.clone());let l=new Qt().makeRotationY(s);return r&&l.multiply(new Qt().makeRotationX(r)),a&&l.multiply(new Qt().makeRotationZ(a)),l.scale(xn(o,o,o)).setPosition(t,e,i),this.m.multiply(l),this}pop(){return this.m=this.stack.pop(),this}in(t,e){return this.push(...t),e(),this.pop()}v(t,e,i,s,r,a,o){if(t.applyMatrix4(this.m),e.transformDirection(this.m),this.p.push(t.x,t.y,t.z),this.n.push(e.x,e.y,e.z),this.c.push(...Wo(i)),this.d.push(...Wo(o??i)),this.t.push(s,r,a,this.room),this.skin!=null){let l=typeof this.skin=="function"?this.skin(t):[[this.skin,1]];for(let c=0;c<4;c++)this.si.push(l[c]?.[0]??0),this.sw.push(l[c]?.[1]??0)}return this.p.length/3-1}tri(...t){this.i.push(...t),this.line&&this.oi.push(...t)}grid(t,e,i,s,{wrap:r=!0,pat:a=0,su:o=1,sv:l=1,c2:c,flip:f=!1}={}){let x=[],h=typeof s=="function"?s:()=>s,d=t+1;for(let u=0;u<=e;u++)for(let m=0;m<=t;m++)x.push(xn(...i(m/t,u/e)));let g=x.map((u,m)=>{let A=m%d,P=m/d|0,S=r?A?A-1:t-1:Math.max(0,A-1),w=r?A<t?A+1:1:Math.min(t,A+1),E=x[P*d+w].clone().sub(x[P*d+S]),C=x[Math.min(e,P+1)*d+A].clone().sub(x[Math.max(0,P-1)*d+A]),y=E.cross(C);return y.lengthSq()<1e-14?null:y.normalize()});for(let u=0;u<g.length;u++)if(!g[u]){let m=u/d|0,A=m?m-1:m+1,P=xn();for(let S=0;S<t;S++)g[A*d+S]&&P.add(g[A*d+S]);g[u]=P.normalize()}let M=x.map((u,m)=>{let A=m%d/t,P=(m/d|0)/e;return this.v(u,f?g[m].negate():g[m],h(A,P),A*o,P*l,a,c)})[0];for(let u=0;u<e;u++)for(let m=0;m<t;m++){let A=M+u*d+m,P=A+1,S=A+d,w=S+1;f?this.tri(A,S,P,P,S,w):this.tri(A,P,S,P,w,S)}return this}ball(t,e,i,s,r,a=12,o=8,l,c=0){let[f,x,h]=Array.isArray(s)?s:[s,s,s];return this.grid(a,o,(d,g)=>{let M=d*Math.PI*2,u=(g-.5)*Math.PI,m=l?l(M,u):1;return[t+Math.sin(M)*Math.cos(u)*f*m,e+Math.sin(u)*x*m,i+Math.cos(M)*Math.cos(u)*h*m]},r,{pat:c})}sweep(t,e,i,{seg:s=10,n:r=(t.length-1)*4,cap:a=[1,1],cp:o=2,rt:l,fold:c,arc:f,pat:x=0,su:h=1,sv:d=1,c2:g}={}){e=e.map(y=>Array.isArray(y)?y:[y,y]);let M=[],u=xn(...t.at(-1)).sub(xn(...t[0])),m=l?xn(...l):Math.abs(u.x)<.75*u.length()?xn(1,0,0):xn(0,0,1),A=[],P=[];for(let y=0;y<=r;y++)A.push(xn(...Xo(t,y/r)));for(let y=0;y<=r;y++)P.push(A[Math.min(r,y+1)].clone().sub(A[Math.max(0,y-1)]).normalize());let S=[];for(let y=0;y<=r;y++){m=m.clone().addScaledVector(P[y],-m.dot(P[y])).normalize();let T=P[y].clone().cross(m),[L,O]=Xo(e,y/r),U={o:A[y],r:m,b:T,rx:L,rz:O,v:y/r};if(!y&&a[0])for(let _=0;_<o;_++){let p=(1-_/o)*Math.PI/2,N=Math.min(L,O)*a[0];S.push({...U,o:A[y].clone().addScaledVector(P[y],-Math.sin(p)*N),rx:L*Math.cos(p),rz:O*Math.cos(p)})}if(S.push(U),y===r&&a[1])for(let _=1;_<=o;_++){let p=_/o*Math.PI/2,N=Math.min(L,O)*a[1];S.push({...U,o:A[y].clone().addScaledVector(P[y],Math.sin(p)*N),rx:L*Math.cos(p),rz:O*Math.cos(p)})}}let w=S.length-1,[E,C]=f||[0,Math.PI*2];return this.grid(s,w,(y,T)=>{let L=S[Math.round(T*w)],O=E+(C-E)*y,U=c?c(O,L.v):1,_=L.o.clone().addScaledVector(L.r,Math.cos(O)*L.rx*U).addScaledVector(L.b,Math.sin(O)*L.rz*U);return[_.x,_.y,_.z]},typeof i=="function"?(y,T)=>i(y,S[Math.round(T*w)].v):i,{wrap:!f,pat:x,su:h,sv:d,c2:g})}box(t,e,i,s,r=0,a=0,o=0,{r:l=.03,k:c=l<=.012?0:1,ry:f=0,rx:x=0,rz:h=0,pat:d=0,s:g=1,c2:M}={}){let u=[t/2,e/2,i/2];l=Math.min(l,...u),this.push(r,a,o,f,x,h);let m=A=>{let P=[];if(!c)return[-u[A],u[A]];for(let S=0;S<=c;S++)P.push(-u[A]+l*S/c);for(let S=c;S>=0;S--)P.push(u[A]-l*S/c);return P};for(let[A,P,S]of[[0,1,2],[1,2,0],[2,0,1]])for(let w of[1,-1]){let E=m(A),C=m(P),y=E.length,T=-1;for(let L of C)for(let O of E){let U=[0,0,0];U[A]=O,U[P]=L,U[S]=w*u[S];let _=U.map((J,Z)=>xe(J,l-u[Z],u[Z]-l)),p=c?xn(...U).sub(xn(..._)).normalize():xn(...U.map((J,Z)=>Z===S?w:0)),N=c?xn(..._).addScaledVector(p,l):xn(...U),z=S===1?[N.x,N.z]:S===2?[N.x,N.y]:[N.z,N.y],B=this.v(N,p,s,z[0]*g,z[1]*g,d,M);T<0&&(T=B)}for(let L=0;L<C.length-1;L++)for(let O=0;O<y-1;O++){let U=T+L*y+O,_=U+1,p=U+y,N=p+1;w>0?this.tri(U,_,p,_,N,p):this.tri(U,p,_,_,p,N)}}return this.pop()}turn(t,e,i=0,s=0,r=0,{seg:a=14,pat:o=0,su:l=1,sv:c=1,c2:f}={}){let x=t.slice(1).map((h,d)=>{let g=t[d],M=Math.hypot(h[0]-g[0],h[1]-g[1])||1;return[(h[1]-g[1])/M,-(h[0]-g[0])/M]});return x.forEach((h,d)=>{let g=typeof e=="function"?e(d):e,M=A=>{let P=x[A];if(!P||h[0]*P[0]+h[1]*P[1]<.6)return h;let S=h[0]+P[0],w=h[1]+P[1],E=Math.hypot(S,w);return[S/E,w/E]},u=[[t[d],M(d-1)],[t[d+1],M(d+1)]],m=-1;for(let[A,P]of u)for(let S=0;S<=a;S++){let w=S/a*Math.PI*2,E=this.v(xn(i+Math.sin(w)*A[0],s+A[1],r+Math.cos(w)*A[0]),xn(Math.sin(w)*P[0],P[1],Math.cos(w)*P[0]),g,S/a*l,A[1]*c,o,f);m<0&&(m=E)}for(let A=0;A<a;A++){let P=m+A,S=P+1,w=P+a+1;this.tri(P,S,w,S,w+1,w)}}),this}cyl(t,e,i,s,r,a,o){return this.turn([[0,0],[t*.92,0],[t,t*.08],[t,e-t*.08],[t*.92,e],[0,e]],i,s,r,a,o)}quad(t,e,i,s,r,a,{ry:o=0,rx:l=0,pat:c=0,su:f=1,sv:x=1,c2:h}={}){let d=this.line;return this.line=!1,this.push(s,r,a,o,l).grid(1,1,(g,M)=>[(g-.5)*t,(M-.5)*e,0],i,{wrap:!1,pat:c,su:f,sv:x,c2:h}).pop(),this.line=d,this}build(){let t=new ln,e=(r,a,o)=>t.setAttribute(r,new Be(new Float32Array(a),o));e("position",this.p,3),e("normal",this.n,3),e("color",this.c,3),e("aT",this.t,4),e("aD",this.d,3),t.setIndex(this.i);let i=["position","normal","aT"];this.si.length&&(t.setAttribute("skinIndex",new Be(new Uint16Array(this.si),4)),e("skinWeight",this.sw,4),i.push("skinIndex","skinWeight"));let s=null;if(this.oi.length){s=new ln;for(let r of i)s.setAttribute(r,t.attributes[r]);s.setIndex(this.oi)}return{g:t,o:s,tris:this.i.length/3}}};var we="#10131f",Rc={worried:[.9,-.55,.05,.92,.96,.1,-.55,.62,0,0,0,0],nervous:[.55,-.1,.3,1.1,1.04,0,-.12,.5,.12,0,.3,.15],listening:[.38,.02,.22,1,1,.04,.34,.58,0,0,0,.25],ah:[.1,.55,.75,1.18,1.08,0,.3,.52,1,0,0,.35],relieved:[.75,-.12,.42,.98,1.04,0,.95,.84,.78,1,0,.85]},zr=256,Su=zr/.42;function Au(n,t,e,i=[0,0],s=0){let[r,a,o,l,c,f,x,h,d,g,M,u]=t,m=e.brow||"#1b1512",A=e.lip||"#5a1f1c";n.setTransform(1,0,0,1,0,0),n.clearRect(0,0,zr,zr),n.setTransform(Su,0,0,-Su,zr/2,zr/2),n.lineCap=n.lineJoin="round";let P=i[0]*.016,S=i[1]*.012;if(u>.02){n.fillStyle=e.blush||"rgba(214,72,52,.34)",n.globalAlpha=u;for(let T of[-1,1])n.beginPath(),n.ellipse(T*.135,-.062,.034,.021,0,0,7),n.fill();n.globalAlpha=1}for(let T of[-1,1]){let L=T*.083+P,O=.012+S,U=.031*c,_=Math.max(.004,.046*l*(1-s));e.glasses&&(n.fillStyle="rgba(255,255,255,.36)",n.beginPath(),n.ellipse(T*.086,.01,.07,.064,0,0,7),n.fill()),n.fillStyle=we,n.save(),n.beginPath(),s>.75?(n.restore(),n.strokeStyle=we,n.lineWidth=.011,n.beginPath(),n.moveTo(L-.03,O),n.quadraticCurveTo(L,O-.016,L+.03,O),n.stroke()):(f>0&&(n.rect(L-.06,O-.08,.12,.08+_*(1-f*2.2)),n.clip(),n.beginPath()),n.ellipse(L,O,U,_,0,0,7),n.fill(),n.fillStyle="#fff",n.beginPath(),n.ellipse(L+.008,O+_*.38,.0085,.0105,0,0,7),n.fill(),n.restore(),e.lash&&(n.strokeStyle=we,n.lineWidth=.009,n.beginPath(),n.moveTo(L-T*U*.1,O+_*1.02*(1-f*1.4)),n.quadraticCurveTo(L+T*U*.9,O+_*1.02*(1-f*1.4),L+T*U*1.6,O+_*.62),n.stroke()),e.old&&(n.strokeStyle="rgba(60,25,10,.42)",n.lineWidth=.006,n.beginPath(),n.moveTo(L-T*.018,O-.056),n.quadraticCurveTo(L+T*.012,O-.066,L+T*.034,O-.05),n.stroke())),n.strokeStyle=m,n.lineWidth=e.lash?.0125:.0175;let p=.077+o*.026+S*.5;n.beginPath(),n.moveTo(T*.043+P*.6,p+r*.026-.004),n.quadraticCurveTo(T*.088+P*.6,p+.017+(r+a)*.013,T*.128+P*.6,p+a*.024-.004),n.stroke()}e.bindi&&(n.fillStyle="#a51f2c",n.beginPath(),n.arc(P*.6,.082,.0105,0,7),n.fill());let w=.078*h,E=-.103+S*.3+(e.tache?-.004:0),C=P*.5+M*.016,y=x*.036;if(d>.05){let T=.052*d,L=new Path2D;L.moveTo(C-w,E+y*.45),L.quadraticCurveTo(C,E+y*.45+(g>.5?-.006:T*.95),C+w,E+y*.45),L.bezierCurveTo(C+w*.85,E-T*1.15,C-w*.85,E-T*1.15,C-w,E+y*.45),L.closePath(),n.fillStyle="#4c1218",n.fill(L),n.save(),n.clip(L),g>.05&&(n.fillStyle="#fff",n.fillRect(C-w,E+y*.45-.02*g,w*2,.04)),n.fillStyle="#d1555a",n.beginPath(),n.ellipse(C,E-T*.98,w*.58,T*.36,0,0,7),n.fill(),n.restore(),n.strokeStyle=we,n.lineWidth=.009,n.stroke(L)}else n.strokeStyle=A,n.lineWidth=.0125,n.beginPath(),n.moveTo(C-w,E+y*.5+M*.006),n.quadraticCurveTo(C,E-y*.95,C+w,E+y*.5-M*.006),n.stroke()}var Eu=.262,Cu=.27,_i=.245,hs=2.35,Se=.235,Br=(n,t,e=0)=>{let i=[Math.sin(n)*Math.cos(t),Math.sin(t),Math.cos(n)*Math.cos(t)],s=1/Math.pow(Math.abs(i[0]/Eu)**hs+Math.abs(i[1]/Cu)**hs+Math.abs(i[2]/_i)**hs,1/hs)+e;return[i[0]*s,i[1]*s+Se,i[2]*s]};function Ru(n,t=0,e=0,i=1){return n.line=!1,n.grid(10,10,(r,a)=>{let o=(r-.5)*.42,l=(a-.5)*.42,c=_i*Math.pow(Math.max(.02,1-Math.abs(o/Eu)**hs-Math.abs((l-.018)/Cu)**hs),1/hs);return[o,l+Se-.018,c+.0035]},"#fff",{wrap:!1,su:i,sv:i}),n}var Js=n=>t=>{t=Math.abs(t);for(let e=1;e<n.length;e++)if(t<=n[e][0]){let[i,s]=[n[e-1],n[e]];return s[1]+(i[1]-s[1])*(1-He(i[0],s[0],t))}return n.at(-1)[1]},wu={part:Js([[0,.86],[.12,.78],[.7,.44],[1.08,.08],[1.42,-.18],[1.75,-.62],[3.15,-.8]]),back:Js([[0,.84],[.6,.7],[1.02,.34],[1.3,-.02],[1.8,-.45],[3.15,-.72]]),short:Js([[0,.6],[.62,.56],[.95,.44],[1.16,0],[1.24,-.2],[1.42,-.16],[1.55,.05],[1.85,-.35],[3.15,-.55]]),fringe:Js([[0,.33],[.72,.3],[.98,.05],[1.25,-.3],[1.7,-.72],[3.15,-.85]]),bald:Js([[0,1.2],[.8,1.05],[1.12,.35],[1.3,0],[1.7,-.3],[3.15,-.55]])};function pg(n,t){let e=t.skin,i=t.hair,s=t.style||"part";n.sweep([[0,-.09,-.01],[0,.03,-.005]],[.078,.07],Zs(e,"#7a3a22",.16),{seg:9,n:2,cap:[0,0]}),n.grid(20,15,(l,c)=>Br(l*Math.PI*2,(c-.5)*Math.PI),e);for(let l of[-1,1])n.ball(l*.262,Se-.012,-.012,[.034,.052,.036],Zs(e,"#b2472e",.1),8,6),t.ring&&n.ball(l*.281,Se-.072,.006,.017,t.ring,6,5);if(n.ball(0,Se-.045,_i+.004,[.024,.021,.026],Zs(e,"#b2472e",.17),8,6),t.cover){let l=Js([[0,.72],[.7,.42],[1.1,-.1],[1.35,-.65],[3.15,-1.1]]);n.grid(24,11,(c,f)=>{let x=(c<.5?c:c-1)*Math.PI*2,h=Math.PI/2-(Math.PI/2-l(x))*Math.min(1,f*1.08);return Br(x,h,f>.95?-.02:.05+.012*Math.sin(x*6)*f)},t.cover,{flip:!0,pat:t.coverPat||0,su:7,sv:4,c2:t.cover2});return}let r=wu[s]||wu.part,a=t.thick||.042,o=t.curly||0;if(s!=="none"&&n.grid(o?30:24,o?14:11,(l,c)=>{let f=(l<.5?l:l-1)*Math.PI*2,x=Math.min(1,c*1.1),h=Math.PI/2-(Math.PI/2-r(f+(t.sweepSide||0)*(Math.cos(f)>0?.22*Math.cos(f):0)))*x,d=a*(1-.45*x**5)*(s==="short"?.38+.62*He(-.1,.75,h):1);return t.quiff&&(d+=t.quiff*Math.max(0,Math.cos(f))*He(.2,.9,x)*(1-x*.55)*(1+.35*Math.sin(f*2+1))),s==="part"&&(d-=.022*Math.exp(-Math.pow(Math.sin(f)*Math.cos(h)/.05,2))*(Math.cos(f)>-.3?1:0)),o&&(d+=o*(.5+.5*Math.sin(f*9+Math.sin(h*7)*1.2)*Math.cos(h*9+f*2))),Br(f,h,c>.96?-.018:d)},i,{flip:!0,pat:8,su:1,sv:1,c2:Zs(i,"#ffffff",.18)}),t.bun)if(n.ball(0,Se+.17+(t.bunY||0),-.285,[.125,.118,.105],i,12,9,(l,c)=>1+.035*Math.sin(l*5+c*6)),t.gajra)for(let l=0;l<13;l++){let c=l/13*6.283;n.ball(Math.cos(c)*.118,Se+.17+Math.sin(c)*.112,-.236,.026,"#fffaf0",6,4)}else n.sweep([0,1,2,3,4,5,6].map(l=>[Math.cos(l*1.0472)*.092,Se+.17+(t.bunY||0)+Math.sin(l*1.0472)*.088,-.225]),[.014,.014],t.band||"#d9603b",{seg:5,n:12,cap:[0,0]});if(t.long){n.sweep([[0,Se+.12,-.17],[0,Se-.12,-.2],[0,-.09,-.17],[0,-.27-t.long,-.15]],[[.2,.1],[.262,.1],[.245,.085],[.17,.05]],i,{seg:16,n:9,rt:[1,0,0],fold:(l,c)=>1+.045*Math.cos(l*9)*c,pat:8});for(let l of[-1,1])n.sweep([[l*.235,Se+.05,.03],[l*.262,Se-.13,.035],[l*.222,-.08,.075],[l*.195,-.24-t.long,.09]],[[.04,.06],[.05,.062],[.05,.05],[.022,.022]],i,{seg:7,n:8,pat:8})}if(t.bob&&n.sweep([[0,Se+.1,-.12],[0,Se-.1,-.13],[0,Se-.25,-.09]],[[.22,.16],[.287,.165],[.25,.13]],i,{seg:18,n:6,rt:[1,0,0],pat:8}),t.plait){let l=t.plait;n.sweep([[0,Se-.1,-.25],[l*.15,0,-.24],[l*.235,-.13,-.06],[l*.2,-.27,.12],[l*.18,-.5,.175]],[.07,.062,.058,.052,.028],i,{seg:8,n:22,fold:(c,f)=>1+.2*Math.sin(f*38+Math.cos(c)*1.1)}),n.ball(l*.18,-.53,.177,[.034,.03,.034],t.band||"#d9603b",7,5),n.sweep([[l*.18,-.54,.177],[l*.182,-.62,.18]],[.026,.012],i,{seg:6,n:2})}if(t.pony&&n.sweep([[0,Se+.16,-.24],[0,Se+.16,-.37],[0,Se-.06,-.4],[0,-.09,-.34]],[.05,.085,.08,.02],i,{seg:9,n:10,pat:8}),t.beard&&n.grid(20,6,(l,c)=>{let f=(l-.5)*2.75,x=-.12-.36*He(.85,.2,Math.abs(f))-.03,h=x-(x+1.25)*c;return Br(f,h,c<.05||l<.02||l>.98?-.01:.02*(1-Math.abs(l-.5)*.6))},i,{wrap:!1,flip:!0}),t.tache)for(let l of[-1,1])n.sweep([[l*.004,Se-.083,_i+.002],[l*.035,Se-.081,_i-.002],[l*.072,Se-.096,_i-.016]],[[.013,.012],[.016,.013],[.006,.006]],i,{seg:6,n:5});if(t.glasses){let l=[];for(let c of[-1,1]){let f=[];for(let x=0;x<=10;x++){let h=x/10*6.283;f.push([c*.086+Math.cos(h)*.072,Se-.008+Math.sin(h)*.066,_i+.018-Math.abs(c*.086+Math.cos(h)*.072)**2*1.6])}n.sweep(f,[.0085,.0085],t.glasses,{seg:5,n:20,cap:[0,0]}),n.sweep([[c*.157,Se-.002,_i-.022],[c*.235,Se+0,.12],[c*.262,Se+.01,.02]],[.008,.008],t.glasses,{seg:5,n:5})}n.sweep([[-.016,Se,_i+.02],[.016,Se,_i+.02]],[.008,.008],t.glasses,{seg:5,n:2})}t.turban&&n.grid(26,12,(l,c)=>{let f=(l<.5?l:l-1)*Math.PI*2,x=.62-.5*He(0,1.35,Math.abs(f))-.12*He(1.6,3,Math.abs(f)),h=Math.PI/2-(Math.PI/2-x)*Math.min(1,c*1.07);return Br(f,h,c>.95?-.01:.05+.05*Math.sin(Math.PI*(.12+c*.76))+.011*Math.sin(c*24+Math.abs(f)*2.4)*He(0,.25,c))},t.turban,{flip:!0})}function mg(n,[t,e,i],s,r,a={}){let o=Math.hypot(...s),l=s.map(h=>h/o),c=Math.atan2(l[0],l[2]),f=-Math.asin(xe(l[1],-1,1));n.push(t,e,i,c,f,a.roll||0,a.s||1),n.ball(0,0,.028,[.043,.027,.048],r,8,5);let x=a.curl||0;for(let h=0;h<4;h++){let d=(h-1.5)*.0205,g=[.046,.056,.052,.04][h],M=a.point&&h!==(a.i||1)?1.5:x;n.sweep([[d,0,.058],[d*1.08,-Math.sin(M)*g*.55,.058+Math.cos(M*.6)*g*.62],[d*1.1,-Math.sin(M*1.4)*g*1.05,.058+Math.cos(M*1.2)*g*1.1]],[.0128,.0125,.011],r,{seg:4,n:2,cp:1})}n.sweep([[(a.side||1)*.034,-.002,.012],[(a.side||1)*.06,-.006,.036],[(a.side||1)*.06,-.012,.062]],[.014,.014,.011],r,{seg:4,n:2,cp:1}),n.pop()}function gg(n,t,e,i){let{sleeve:s,skin:r}=e,[a,o]=i,l=[t*.165,e.sy-.02,0],c=e.sleeveLen??.92,f=[l,[(l[0]+a[0])/2+t*.012,(l[1]+a[1])/2,(l[2]+a[2])/2],a,[(a[0]+o[0])/2,(a[1]+o[1])/2-.004,(a[2]+o[2])/2],o],x=g=>xg(f,g);c<.9&&n.sweep([x(c-.15),x((c+1)/2),o],[.042,.038,.033],r,{seg:7,n:3,cp:1});let h=[0,.25,.5,.75,1].map(g=>x(g*c));n.sweep(h,[.07,.062,.056,c<.7?.066:.05,c<.7?.066:.047],s,{seg:8,n:9,cap:[1,.35],fold:(g,M)=>1+.03*Math.sin(M*24+g*2)*He(.3,.55,M)*(1-He(.85,1,M)),pat:e.pat||0,su:3,sv:5,c2:e.c2});let d=[o[0]-a[0],o[1]-a[1],o[2]-a[2]];mg(n,o,e.hdir?.[t]||d,r,{side:-t,curl:.35,...e.hand?.[t]})}var xg=(n,t)=>Xo(n,xe(t));var Tu={arm:n=>n<0?3:6,leg:n=>n<0?9:11};function Ic(n){let t=n.sit?-.115:0;return{Y:t,pelvis:[0,.5+t,0],spine:[0,.58+t,0],head:[0,.9+t,0],S:e=>[e*.165,.81+t,0],E:e=>[e*.212,.613+t,-.012],H:e=>[e*.207,.405+t,.018],T:e=>[e*.084,.5,0],K:e=>[e*.085,.285,.006]}}function Iu(n,t,e=0){let i=Ic(t),s=C=>e+C,r=(C,y,T)=>(C.x-y[0])*T[0]+(C.y-y[1])*T[1]+(C.z-y[2])*T[2],a=(C,y)=>{let T=[y[0]-C[0],y[1]-C[1],y[2]-C[2]],L=Math.hypot(...T);return T.map(O=>O/L)},o=C=>{let y=C.y-i.Y,T=He(.52,.7,y);if(t.sit||t.wear==="sari")return[[s(0),1-T],[s(1),T]];let L=He(.57,.4,y)*.92,O=He(-.075,.075,C.x);return[[s(1),T],[s(0),(1-T)*(1-L)],[s(11),(1-T)*L*O],[s(9),(1-T)*L*(1-O)]]},l=C=>t.sit||t.wear==="sari"?s(0):y=>{let T=He(.47,.57,y.y),L=He(.325,.245,y.y),O=s(Tu.leg(C));return[[s(0),T],[O,(1-T)*(1-L)],[O+1,(1-T)*L]]},c=C=>{let y=i.S(C),T=i.E(C),L=i.H(C),O=a(y,T),U=a(T,L),_=O.map((N,z)=>N+U[z]),p=s(Tu.arm(C));return N=>{let z=He(-.03,.06,r(N,y,O)),B=He(-.07,.07,r(N,T,_)*.7),J=He(-.012,.012,r(N,L,U)+.004);return[[s(1),1-z],[p,z*(1-B)],[p+1,z*B*(1-J)],[p+2,z*B*J]]}};n.skin=o;let f=t.sit,x=t.top,h=t.c2||"#fff3df",d=t.pat||0,g=t.leg||"#34508f",M=t.skin,u=f?-.115:0;t.sy=.83+u;let m={seg:16,rt:[1,0,0],pat:d,su:t.su||9,sv:t.sv||9,c2:h},A=t.wear||"kurta",P=t.wide||1,S=(C,y,T=0)=>(L,O)=>1+C*Math.cos(L*y+T)*Math.pow(1-O,1.4);for(let C of[-1,1])if(n.skin=l(C),f){let y=C*(t.knee||.1);n.sweep([[C*.085,.37,-.02],[y,.385,.17],[y,.37,.3],[y,.2,.325],[y,.075,.31]],A==="shirt"?[.092,.088,.08,.066,.062]:[.075,.072,.07,.064,.06],A==="sari"?x:g,{seg:8,n:9}),Cc(n,y,.35,t)}else A!=="sari"?(n.sweep([[C*.08,.5,0],[C*.084,.3,.012],[C*.086,.07,0]],[.088,.07,.06],g,{seg:9,n:6,fold:(y,T)=>1+.05*Math.sin(T*20)*T}),Cc(n,C*.088,.035,t)):Cc(n,C*.07,.07,t);n.skin=o;let w=[[0,.655+u,0],[0,.78+u,-.004],[0,.852+u,-.008],[0,.888+u,-.008]],E=[[.158*P,.118*P],[.182,.118],[.13,.092],[.07,.066]];if(f)n.sweep([[0,.335,-.03],[0,.45,-.02],...w],[[.185*P,.15*P],[.165*P,.135*P],...E],x,{...m,n:10,cap:[.4,.2]}),A!=="shirt"&&n.sweep([[0,.4,.03],[0,.425,.18],[0,.385,.345],[0,.25,.395],[0,t.hem??.15,.39]],[[.18,.09],[.185,.068],[.18,.05],[.185,.03],[.195,.026]],x,{seg:14,n:10,rt:[1,0,0],pat:d+(d?10:0),su:t.su||9,sv:-7,c2:h,fold:(C,y)=>1+.035*Math.cos(C*8)*y,cap:[1,.5]});else if(A==="sari")n.sweep([[0,.03,0],[0,.25,0],[0,.5,0],...w],[[.215,.18],[.2,.165],[.165,.135],...E],x,{...m,seg:26,n:12,pat:d?d+10:0,cap:[.05,.2],fold:(C,y)=>1+(1-y)*.045*Math.cos(C*13)*(Math.sin(C)<.2?1:.25)});else{let C=A==="shirt"?.44:t.hem??.27;n.sweep([[0,C,0],[0,(C+.655)/2,0],...w],[[(A==="shirt"?.172:.225)*P,(A==="shirt"?.13:.172)*P],[.172*P,.134*P],...E],x,{...m,n:11,cap:[.08,.2],fold:S(A==="shirt"?.02:.055,7,t.ph||0),pat:d?d+(A==="shirt"?0:10):0})}if(A==="sari"&&n.sweep([[-.17,.46+u,.09],[-.05,.6+u,.145],[.09,.77+u,.125],[.125,.862+u,.02],[.12,.76+u,-.125],[.1,.48+u,-.17],[.1,.25+u*.4,-.2]],[[.05,.02],[.072,.018],[.07,.016],[.06,.016],[.085,.016],[.1,.016],[.11,.014]],h,{seg:8,n:18,rt:[1,0,0],fold:C=>1+.05*Math.cos(C*7),pat:t.pallu||0,su:6,sv:14,c2:t.c3||x}),t.collar)for(let C of[-1,1])n.sweep([[C*.066,.888+u,-.01],[C*.07,.876+u,.048],[C*.018,.835+u,.105]],[[.017,.02],[.02,.018],[.012,.012]],t.collar,{seg:6,n:7});if(t.dupatta){let C=t.dupatta;n.sweep([[-.13,.55+u,-.13],[-.13,.82+u,-.06],[-.115,.862+u,.02],[-.05,.76+u,.122],[.05,.76+u,.122],[.115,.862+u,.02],[.13,.82+u,-.06],[.13,.5+u,-.14]],[[.05,.014],[.046,.02],[.044,.022],[.042,.02],[.042,.02],[.044,.022],[.046,.02],[.06,.014]],C,{seg:7,n:22,rt:[0,0,1],fold:y=>1+.06*Math.cos(y*5),pat:t.dpat||0,su:3,sv:22,c2:t.d2})}if(t.scarf)for(let C of[-1,1])n.sweep([[0,.875+u,-.085],[C*.085,.878+u,-.02],[C*.07,.83+u,.09],[C*.075,.62+u,.135],[C*.085,.42+u,.155+(f?.03:0)]],[[.03,.026],[.034,.03],[.036,.022],[.042,.016],[.046,.014]],t.scarf,{seg:7,n:14,rt:[1,0,0],pat:t.dpat||0,su:3,sv:16,c2:t.d2});if(t.coat){let y=f?.42:.3;n.sweep([[0,y,f?-.03:-.005],[0,.5+u*.4,-.012],[0,.655+u,0],[0,.78+u,-.004],[0,.852+u,-.008],[0,.885+u,-.012]],[[.225,.175],[.19,.155],[.174,.134],[.197,.134],[.146,.107],[.084,.08]],"#fffdf8",{seg:20,n:16,rt:[1,0,0],arc:[-Math.PI/2+.42,Math.PI*1.5-.42],cap:[0,0],fold:(T,L)=>1+.03*Math.cos(T*6)*(1-L)});for(let T of[-1,1])n.sweep([[T*.075,.885+u,.01],[T*.082,.83+u,.098],[T*.052,.7+u,.138]],[[.022,.014],[.032,.012],[.008,.008]],"#ffffff",{seg:6,n:8});n.box(.07,.075,.012,"#ffffff",.1,.7+u,.137,{r:.006,ry:.35}),n.box(.012,.05,.012,"#1f35e0",.115,.755+u,.132,{r:.004,ry:.35})}if(t.bag){for(let C of[-1,1])n.sweep([[C*.1,.85+u,-.07],[C*.118,.862+u,.02],[C*.118,.72+u,.128],[C*.13,.56+u,.1]],[[.022,.012],[.022,.012],[.022,.01],[.02,.01]],t.bag,{seg:6,n:10,rt:[1,0,0]});n.box(.27,.32,.15,t.bag,0,.68+u,-.205,{r:.06,k:2}),n.box(.2,.14,.05,Zs(t.bag,"#000",.18),0,.62+u,-.285,{r:.02})}t.lan&&(n.sweep([[-.05,.87+u,.055],[-.02,.72+u,.133],[0,.61+u,.145]],[.007,.007],t.lan,{seg:5,n:6}),n.sweep([[.05,.87+u,.055],[.02,.72+u,.133],[0,.61+u,.145]],[.007,.007],t.lan,{seg:5,n:6}),n.box(.075,.095,.012,"#fff",0,.565+u,.156,{r:.008}),n.box(.05,.02,.006,t.lan,0,.59+u,.163,{r:.003}));for(let C of[-1,1])n.skin=c(C),gg(n,C,{...t,sleeve:t.coat?"#fffdf8":t.sleeve||x,pat:t.coat||t.sleeve?0:d,sleeveLen:t.coat?.94:t.sleeveLen},[i.E(C),i.H(C)]);n.skin=s(2),n.in(i.head.concat(),()=>pg(n,t)),n.skin=null}function Cc(n,t,e,i){let s=i.shoe||"#5b3626";n.ball(t,.046,e+.02,[.06,.046,.1],i.sandal?i.skin:s,9,6,(r,a)=>a<0?.98:1),n.box(.1,.022,.19,i.sole||"#3a2219",t,.012,e+.02,{r:.0125}),i.sandal&&n.sweep([[t-.055,.03,e+.045],[t,.082,e+.05],[t+.055,.03,e+.045]],[[.02,.01],[.02,.01],[.02,.01]],s,{seg:5,n:5,rt:[0,0,1]})}var In=["reception","consulting","notice","discussion","desk","doctors","online"],kt=2.02,ve=-1.12,Ne=1.6,qo=.75,kn=1.2,Ri=3.44,qe=-.8,ke=-.4,kr=4.22,We=-2.55,Pn=1.35,Bn=3.43,zn=3.93,_n={reception:[-3.1,0,-1.2],consulting:[-1.2,0,1.4],notice:[1.4,0,3.1],discussion:[-3.1,kt,-.4],desk:[-.4,kt,1.15],doctors:[1.15,kt,3.1],online:[2.1,qe,4.1]},$s=n=>{let[t,e,i]=_n[n];return n==="online"?[[t,e,Ri],[i,e+1.7,Ri+1.4]]:[[t,e,ve],[i,e+1.86,Ne]]},G={blue:"#1f35e0",deep:"#1828b8",cream:"#fff6e6",white:"#fffdf8",wood:"#c98a55",wood2:"#a96b3c",dark:"#5b3626",steel:"#c5cbd8",terra:"#cf6140",teal:"#1d7f78",maroon:"#8e2a3a",pink:"#f2a3ae",coral:"#ee7f5e",mari:"#eda23a",leaf:"#2f8a55",leaf2:"#57a869",plum:"#77336a",denim:"#3d5a9e",sky:"#c9d3ff",paper:"#fffaf0"},vn={a:"#f8d3ab",b:"#e3a878",c:"#c98a5a",d:"#9c623b",e:"#f0be90"},ni="#1d1714",_g="#3b2419";function*Pu(n){let t=(_,p)=>{let N=In.indexOf(_);n.room=N;let[z,B,J]=_n[_];n.in([(z+J)/2,B,0],()=>p(J-z))};yield;let e=(_,p,N,z=1,B=0)=>n.in([_,p,N,0,0,0,z],()=>{n.turn([[0,0],[.1,0],[.13,.17],[.145,.18],[.145,.215],[.12,.215],[.11,.19],[0,.19]],B===2?G.blue:G.terra,0,0,0,{seg:12});let J=B?9:7;for(let Z=0;Z<J;Z++){let tt=Z*2.4,Q=.25+.13*(Z*7%5)/4,ut=B?.052:.075;n.sweep([[0,.18,0],[Math.sin(tt)*Q*.35,.18+Q*.8,Math.cos(tt)*Q*.35],[Math.sin(tt)*Q,.2+Q*(B?1.15:.95),Math.cos(tt)*Q]],[[.008,.006],[ut,.012],[.006,.004]],Z%2?G.leaf:G.leaf2,{seg:4,n:4,cp:1})}}),i=(_,p,N,z=G.blue)=>n.in([_,0,p,N],()=>{n.box(.42,.07,.4,z,0,.295,0,{r:.034}),n.box(.4,.36,.06,z,0,.56,-.2,{r:.03,rx:-.08});for(let[B,J]of[[-1,-1],[1,-1],[-1,1],[1,1]])n.sweep([[B*.16,.28,J*.14],[B*.185,0,J*.17]],[.018,.015],G.wood2,{seg:6,n:1})}),s=[],r=(_,p)=>{n.cyl(.012,.16,G.steel,_,1.7,p,{seg:6}),s.push([n.room,_,p])},a=(_,p)=>n.in([_,p,ve+.03],()=>{n.in([0,0,0,0,Math.PI/2],()=>{n.cyl(.135,.04,G.blue,0,0,0,{seg:20}),n.cyl(.112,.046,G.white,0,0,0,{seg:20})}),n.box(.012,.075,.01,we,0,.03,.05,{r:.004}),n.box(.055,.012,.01,we,.022,0,.05,{r:.004})}),o=(_,p,N,z,B=0,J=.2)=>{let Z=[G.blue,G.terra,G.cream,G.teal,G.mari,G.maroon,G.sky,G.pink],tt=_;for(let Q=0;Q<z;Q++){let ut=.038+(Q*5+B)%4*.009,ft=J*(.82+(Q*3+B)%5*.045);n.box(ut,ft,.15,Z[(Q*3+B)%8],tt+ut/2,p+ft/2,N,{k:0,rz:Q===z-1?.12:0}),tt+=ut+.004}},l=(_,p,N,z={})=>n.in([_,p,N,z.ry||0,z.rx??-Math.PI/2],()=>{n.quad(.16*(z.s||1),.21*(z.s||1),G.paper,0,0,.002);for(let B=0;B<4;B++)n.quad((.11-B%3*.018)*(z.s||1),.009,B?"#9aa3bd":G.blue,-.006*(B%3),(.06-B*.034)*(z.s||1),.004)}),c=(_,p,N,z,B,J=G.wood2)=>n.in([_,p,ve+.035],()=>{n.box(N,z,.035,J,0,0,0,{r:.012}),n.quad(N-.06,z-.06,G.cream,0,0,.0195),B&&n.in([0,0,.022],B)}),f=(_,p,N=.002)=>n.quad(_[2],_[3],p,_[0],_[1],N,{pat:9}),x=(_,p,N,z="#c9793b")=>{n.turn([[0,0],[.022,0],[.028,.06],[.024,.06],[.022,.05],[0,.05]],B=>B>2?z:"#dfe8f2",_,p,N,{seg:8})},h=(_,p,N,z=.012,B=.5,J=N)=>{let Z=n.line;n.line=!1,n.in([_,z,p],()=>n.quad(N*2,J*2,[B,0,0],0,0,0,{rx:-Math.PI/2,pat:20})),n.line=Z};yield,n.room=-1;let d=G.white,g=.53,M=7.5;n.box(M,.12,2.98,"#e9dcc6",g,-.06,.27,{r:.03}),n.box(6.54,.14,3,d,-.02,kt-.09,.27,{r:.045,k:2}),n.box(1.1,.14,.8,d,3.72,kt-.09,1.37,{r:.03}),n.box(M+.12,.16,3.08,d,g,2*kt-.08,.27,{r:.05,k:2}),n.box(M-.06,2*kt-.1,.1,d,g,kt-.02,ve-.07,{r:.03});for(let _ of[-3.16,kr+.06])n.box(.12,2*kt-.1,2.84,d,_,kt-.02,.25,{r:.04,k:2});let u=(_,p)=>!p&&(_==="reception"||_==="discussion")?.02:Ne-qo,m=(_,p)=>n.box(.1,1.88,qo-ve,d,_,p+.93,(qo+ve)/2,{r:.035});for(let _ of[-1.2,1.4,3.16])m(_,0);for(let _ of[-.4,1.15,3.16])m(_,kt);{let _=n.line,p=7,N=qo+.2,z=-.6,B=(N-z)/p,J=kt/2/p,Z=.46,tt=(ut,ft,Ht,Ft,Tt)=>{n.box(Z,.05,B+.03,Tt%2?"#f0c795":"#eabd88",ut,ft-.022,Ht,{r:.014}),n.line=!1,n.box(Z-.02,J,.02,"#fff3df",ut,ft-J/2-.02,Ht+Ft*B/2,{k:0}),n.line=_};for(let ut=0;ut<p;ut++)tt(Bn,(ut+1)*J,N-(ut+.5)*B,1,ut),tt(zn,kt/2+(ut+1)*J,z+(ut+.5)*B,-1,ut);n.box(1.02,.08,.56,"#eabd88",(Bn+zn)/2,kt/2-.04,z-.24,{r:.02}),n.line=!1,n.quad(1,1.86*2+.1,"#cfd8ff",(Bn+zn)/2+.02,kt,ve+.01),n.quad(2.7,3.9,"#b9c6ff",kr-.005,kt,.24,{ry:-Math.PI/2}),n.quad(1.03,Ne-ve,"#f3ecdf",3.7,.006,(ve+Ne)/2,{rx:-Math.PI/2,pat:5,c2:"#8b9bea",su:4,sv:11}),n.quad(1.03,Ne-N,"#f3ecdf",3.7,kt+.006,(Ne+N)/2,{rx:-Math.PI/2,pat:5,c2:"#8b9bea",su:4,sv:3}),n.line=_;let Q=(ut,ft,Ht)=>{n.sweep([ft,Ht].map(([Ft,Tt])=>[ut,Ft+.42,Tt]),[.018,.018],G.blue,{seg:6,n:1});for(let Ft=0;Ft<=4;Ft++){let Tt=Ft/4,et=ft[0]+(Ht[0]-ft[0])*Tt,at=ft[1]+(Ht[1]-ft[1])*Tt;n.sweep([[ut,et,at],[ut,et+.42,at]],[.011,.011],G.blue,{seg:5,n:1,cap:[0,0]})}};Q(Bn-.24,[.12,N-.05],[kt/2,z]),Q(zn-.25,[kt/2+.12,z+.05],[kt,N]),n.in([3.75,1.5,ve+.035],()=>{n.box(.4,.5,.03,G.white,0,0,0,{r:.012}),n.quad(.32,.42,"#bfe3ff",0,0,.017,{pat:22,c2:"#fff4d6"})})}n.sweep([[-3.08,kt+.4,Ne-.03],[4.14,kt+.4,Ne-.03]],[.017,.017],G.blue,{seg:6,n:1}),n.sweep([[-3.08,kt+.2,Ne-.03],[4.14,kt+.2,Ne-.03]],[.009,.009],G.blue,{seg:5,n:1});for(let _=0;_<=8;_++)n.sweep([[-3.08+_*.9025,kt,Ne-.03],[-3.08+_*.9025,kt+.4,Ne-.03]],[.014,.014],G.blue,{seg:5,n:1,cap:[0,0]});let A=(_,p,N,z,B,J,Z=4)=>t(_,tt=>{let Q=n.line;n.line=!1,tt-=.09;let ut=Ne-ve,ft=(ve+Ne)/2,Ht=.62,Ft=(at,Mt,Nt,gt)=>{n.quad(at,Ht,N,Mt,Ht/2,Nt,{ry:gt}),n.quad(at,1.24,p,Mt,Ht+.62,Nt,{ry:gt}),n.in([Mt,Ht,Nt,gt],()=>n.box(at,.035,.02,G.white,0,0,.005,{r:.008})),n.in([Mt,.03,Nt,gt],()=>n.box(at,.07,.03,G.white,0,0,.005,{r:.01}))};n.quad(tt,.01,N,0,-.02,ve),Ft(tt,0,ve+.008,0);let Tt=u(_,0),et=u(_,1);Ft(ut-Tt,-tt/2+.012,ft-Tt/2,Math.PI/2),Ft(ut-et,tt/2-.012,ft-et/2,-Math.PI/2),n.quad(tt,ut,z,0,.006,ft,{rx:-Math.PI/2,pat:B,c2:J,su:tt*Z,sv:ut*Z}),n.quad(tt,ut,"#fff8ec",0,1.853,ft,{rx:Math.PI/2}),n.line=Q});A("reception","#ffdcbb","#e98d64","#f7e9d2",5,"#d98662"),A("consulting","#d9ecdf","#6fae9b","#d9a671",6,"#c08a56",3),A("notice","#dfe4ff","#7f92f0","#f3ecdf",5,"#8b9bea"),A("discussion","#ffeccc","#e9b45f","#cf9561",6,"#b67b49",3),A("desk","#ffdcd6","#d97f7f","#f7e9dc",5,"#c56a6f"),A("doctors","#dcebf2","#5c93b5","#c98d5d",6,"#ae7446",3);for(let _ of In.slice(0,6)){let[p,N,z]=_n[_];n.room=In.indexOf(_),n.in([(p+z)/2-(_==="discussion"?.55:0),N+1.83,Ne+.1],()=>{n.box(.05,.05,.12,we,0,.045,-.06,{r:.015}),n.turn([[0,-.075],[.055,-.06],[.075,-.015],[.062,.03],[0,.05]],"#c9f04d",0,0,0,{seg:12,pat:21})})}yield,n.room=-1;let P=2*kt;for(let[_,p,N,z]of[[.53,1.75,7.62,.1],[.53,-1.21,7.62,.1],[-3.23,.27,.1,3],[4.29,.27,.1,3]])n.box(N,.26,z,G.white,_,P+.1,p,{r:.035});n.quad(7.4,2.9,"#d8896a",.53,P+.004,.27,{rx:-Math.PI/2,pat:5,c2:"#c97659",su:18,sv:7}),n.in([3.3,P,-.2],()=>{for(let[_,p]of[[-1,-1],[1,-1],[1,1],[-1,1]])n.box(.05,.3,.05,G.steel,_*.26,.15,p*.26,{r:.01});n.box(.66,.05,.66,G.steel,0,.31,0,{r:.015}),n.turn([[0,0],[.29,0],[.3,.02],[.3,.1],[.285,.12],[.3,.14],[.3,.24],[.285,.26],[.3,.28],[.3,.38],[.27,.45],[.11,.53],[.11,.57],[0,.575]],"#23262f",0,.335,0,{seg:20}),n.sweep([[.3,.42,0],[.42,.4,0],[.45,.2,0],[.45,-.1,0]],[.018,.018],G.steel,{seg:6,n:8})}),n.in([2,P,-.4],()=>{n.cyl(.02,.42,G.steel,0,0,0,{seg:6}),n.in([0,.46,.02,-.5,-.75],()=>n.turn([[0,-.02],[.13,0],[.22,.06],[.212,.066],[.12,.015],[0,0]],"#e8ecf5",0,0,0,{seg:18})),n.sweep([[0,.46,.02],[-.09,.62,.16]],[.01,.014],we,{seg:5,n:1})}),e(-2.95,P,1.35,.95,1),e(-2.6,P,1.45,.75,0),e(.75,P,1.5,.7,2),e(3.95,P,1.4,.9,0),n.in([.35,P,-.3],()=>{for(let _ of[-.8,.8])n.cyl(.018,.66,G.wood2,_,0,0,{seg:6});n.sweep([[-.8,.63,0],[0,.57,0],[.8,.63,0]],[.007,.007],we,{seg:4,n:8}),[["#fffdf8",-.5,.3],[G.coral,-.12,.26],[G.sky,.26,.3],["#fffdf8",.57,.2]].forEach(([_,p,N],z)=>n.sweep([[p,.6,0],[p,.45,.014],[p,.27-.03*(z%2),0]],[[N/2,.012],[N/2,.012],[N/2*1.03,.012]],_,{seg:12,n:6,rt:[1,0,0],fold:B=>1+.05*Math.cos(B*6+z),pat:z===1?3:0,su:9,sv:6,c2:G.cream}))}),n.in([-3.24,0,0,-Math.PI/2],()=>{n.in([-.35,kt+.98,0],()=>{n.box(.62,.42,.2,"#eef0f5",0,0,.1,{r:.03}),n.in([-.08,0,.2,0,Math.PI/2],()=>{n.turn([[0,0],[.15,0],[.15,.015],[.13,.02],[0,.02]],"#4b5163",0,0,0,{seg:16})})});for(let[_,p]of[[.45,kt+.9],[-.1,.92],[.62,.92]]){n.box(.46,.66,.06,G.blue,_,p,.02,{r:.02});for(let N of[-1,1])n.box(.18,.56,.03,"#bcd0ff",_+N*.1,p,.045,{r:.01});n.box(.54,.05,.14,G.white,_,p-.36,.06,{r:.015}),n.box(.58,.05,.2,G.white,_,p+.4,.08,{r:.015})}n.sweep([[.98,2*kt-.1,.05],[.98,.1,.05]],[.03,.03],G.terra,{seg:7,n:2})}),yield;let S=7.86,w=.53;n.line=!1,n.box(S,.62,3.56,"#f4e3c4",w,-.43,.34,{r:.09,k:2}),n.box(S,.09,.62,"#efe0c8",w,-.075,2,{r:.03});for(let _=0;_<13;_++)n.box(.022,.004,.5,"#d9c6a4",-3.05+_*.61,-.029,2.01,{k:0});n.box(S,.36,1.24,"#5c6586",w,ke-.18,2.82,{r:.07,k:2});for(let _=0;_<7;_++)_!==4&&n.box(.5,.006,.055,"#fffaf0",-2.85+_*1.06,ke+.003,2.82,{k:0});n.box(4.9,.34,1.78,"#8fbf86",2,qe-.17,4.24,{r:.09,k:2}),n.box(4.9,.5,.16,"#efe0c8",2,ke-.25,3.38,{r:.03});for(let _=0;_<5;_++)n.box(.1,.008,.86,"#fffaf0",Pn+(_-2)*.17,ke+.004,2.82,{k:0});n.line=!0;for(let _ of[We,Pn])for(let p=0;p<2;p++)n.box(.86,.14,.17,"#e2cba4",_,-.12-p*.13,2.36+p*.12,{r:.02});for(let _=0;_<2;_++)n.box(.8,.16,.18,"#efe0c8",Pn,ke-.09-_*.14,3.52+_*.15,{r:.02});n.box(.95,.05,.2,"#e2cba4",We,0,1.84,{r:.02}),n.box(.62,.012,.28,G.terra,We,-.022,2.06,{r:.004,pat:2,c2:G.cream,s:22});for(let _=0;_<4;_++)n.box(.3,.02,.2,"#d8cdb8",1.52+_*.02,qe+.005,3.9+_*.24,{r:.009,ry:.2*_});n.room=-2;for(let _ of[-1,1])n.box(.07,1.5,.09,G.blue,We+_*.44,.75,Ne+.12,{r:.02});n.box(1.02,.1,.12,G.blue,We,1.53,Ne+.12,{r:.03}),n.room=-2,e(-3.15,-.03,1.98,.8,1),e(.3,-.03,2,.75,0),e(2.35,-.03,1.98,.9,1),e(4.15,-.03,1.98,.8,0);let E=()=>{let _="#f2b233",p="#1c6b45",N=(z,B,J=.13)=>n.in([z,J,B,0,0,Math.PI/2],()=>{n.turn([[0,-.045],[J*.8,-.045],[J,-.028],[J,.028],[J*.8,.045],[0,.045]],"#23262f",0,0,0,{seg:14}),n.turn([[0,-.052],[J*.45,-.05],[J*.45,.05],[0,.052]],G.steel,0,0,0,{seg:10})});N(-.27,-.4),N(.27,-.4),N(0,.56,.12),n.box(.62,.1,.98,p,0,.2,-.08,{r:.04,k:2}),n.box(.62,.34,.2,p,0,.38,-.52,{r:.07,k:2});for(let z of[-1,1])n.box(.05,.26,.5,p,z*.29,.34,-.36,{r:.024});n.sweep([[0,.2,.38],[0,.33,.53],[0,.52,.5],[0,.6,.44]],[[.27,.08],[.25,.11],[.255,.07],[.27,.03]],p,{seg:14,n:8,rt:[1,0,0]}),n.ball(0,.42,.645,[.055,.055,.03],"#fff3c4",10,6),n.box(.5,.05,.02,_,0,.27,.635,{r:.008}),n.box(.5,.09,.26,G.dark,0,.35,-.34,{r:.04}),n.box(.5,.25,.07,G.dark,0,.5,-.46,{r:.03}),n.box(.26,.07,.2,G.dark,0,.36,.12,{r:.03}),n.sweep([[-.17,.6,.33],[0,.57,.36],[.17,.6,.33]],[.014,.014],we,{seg:5,n:4});for(let z of[-1,1])n.sweep([[z*.265,.55,.45],[z*.27,.78,.37],[z*.275,.98,.27]],[.016,.016],we,{seg:5,n:4}),n.sweep([[z*.285,.45,-.1],[z*.285,.98,-.1]],[.014,.014],we,{seg:5,n:1}),n.ball(z*.33,.68,.42,[.02,.035,.03],we,6,5);n.quad(.47,.36,"#dbe9ff",0,.77,.385,{rx:-.36}),n.sweep([[0,.5,-.63],[0,.8,-.63],[0,1,-.5],[0,1.055,-.15],[0,1.03,.22],[0,.99,.36]],[[.3,.03],[.31,.03],[.315,.04],[.32,.045],[.315,.04],[.3,.025]],_,{seg:14,n:16,rt:[1,0,0]});for(let z of[-1,1])n.sweep([[z*.3,.52,-.56],[z*.305,.82,-.54],[z*.31,.99,-.4]],[[.03,.1],[.03,.1],[.03,.06]],_,{seg:8,n:6,rt:[1,0,0]})};n.in([.15,qe,4.05,0,0,0,.86],()=>{h(0,0,.55,.02,.45),n.sweep([[0,0,0],[.02,.35,0],[-.03,.72,0]],[.075,.055,.045],G.dark,{seg:8,n:5}),n.sweep([[0,.45,0],[.16,.68,.03]],[.035,.028],G.dark,{seg:6,n:2}),[[0,1,0,.34],[.26,.86,.05,.25],[-.25,.86,.06,.26],[.08,1.22,-.03,.25],[-.02,.86,.22,.24]].forEach(([p,N,z,B],J)=>n.ball(p,N,z,[B,B*.86,B*.92],[G.leaf,G.leaf2,"#3f9860"][J%3],14,10,(Z,tt)=>1+.045*Math.sin(Z*6+J)*Math.cos(tt*5)))});let C=()=>{let _="#c98a55";n.sweep([[-.17,.07,0],[0,.085,.02],[.15,.075,.05]],[[.07,.075],[.085,.08],[.07,.07]],_,{seg:10,n:6}),n.ball(.23,.075,.1,[.075,.065,.07],_,10,7),n.ball(.29,.055,.135,[.045,.034,.04],"#e9c39b",8,6),n.ball(.325,.063,.155,.014,we,6,4);for(let p of[-1,1])n.sweep([[.2+p*.03,.13,.08+p*.04],[.2+p*.05,.09,.08+p*.085]],[[.022,.014],[.012,.01]],G.dark,{seg:5,n:2});n.sweep([[-.23,.06,0],[-.29,.04,.09],[-.21,.03,.16]],[.024,.02,.012],_,{seg:6,n:6}),n.sweep([[.12,.025,.1],[.24,.02,.17]],[.024,.022],_,{seg:6,n:2}),n.sweep([[.235,.093,.165],[.25,.089,.168]],[.004,.004],we,{seg:4,n:1})};n.room=-2,h(.95,4.55,.3,qe+.02,.5,.2),yield,t("reception",()=>{r(.1,.1),a(.55,1.42),n.box(1.12,.66,.36,G.wood,-.22,.34,-.36,{r:.05,k:2,pat:6,c2:G.wood2,s:4}),n.box(1.24,.06,.48,G.cream,-.22,.7,-.36,{r:.028,k:2});for(let _=0;_<3;_++)n.box(.28,.42,.02,G.wood2,-.6+_*.37,.34,-.172,{r:.03});n.in([-.62,.73,-.36,.5],()=>{n.box(.3,.21,.03,we,0,.17,0,{r:.016}),n.quad(.27,.18,"#9fb4ff",0,.17,-.017,{ry:Math.PI}),n.box(.05,.08,.03,we,0,.04,0),n.box(.15,.014,.1,we,0,.007,0)}),n.box(.3,.022,.22,G.paper,-.12,.742,-.34,{r:.006}),n.box(.004,.024,.22,"#9aa3bd",-.12,.744,-.34,{r:.001}),n.turn([[0,0],[.035,0],[.035,.08],[.028,.08],[.028,.02],[0,.02]],G.blue,.17,.73,-.42,{seg:10});for(let _=0;_<3;_++)n.sweep([[.17,.76,-.42],[.16+_*.014,.87,-.43+_*.012]],[.006,.006],[G.terra,we,G.teal][_],{seg:4,n:1});n.turn([[0,0],[.045,0],[.045,.012],[.035,.03],[.012,.042],[.012,.055],[0,.055]],G.mari,.29,.73,-.25,{seg:12}),n.in([-.42,1.36,ve+.09],()=>{n.box(.82,.42,.14,G.wood2,0,0,0,{r:.02});for(let _=0;_<4;_++)for(let p=0;p<2;p++)n.box(.17,.16,.02,"#6a3f22",-.3+_*.2,-.095+p*.19,.066,{r:.008}),(_+p*2)%3!==1&&n.box(.13,.09+.02*(_%2),.03,[G.paper,G.sky,G.pink,G.mari][(_+p)%4],-.3+_*.2,-.12+p*.19,.075,{r:.006})}),n.in([.68,0,-.72,-.12],()=>{n.box(.42,.035,.34,"#8fa0d8",0,.33,0,{r:.015}),n.box(.42,.32,.035,"#8fa0d8",0,.56,-.18,{r:.015,rx:-.12});for(let _ of[-1,1])n.sweep([[_*.17,.32,.12],[_*.17,.02,.14]],[.016,.016],G.steel,{seg:6,n:1})}),e(-.76,0,.62,1.25,1),h(-.76,.62,.22),h(-.22,-.3,.72,.013,.5,.34)}),yield,t("consulting",()=>{r(.1,.25),n.box(2,.014,1.35,G.maroon,.08,.012,.12,{r:.006}),n.box(1.84,.016,1.19,"#f0c9a0",.08,.013,.12,{r:.006}),n.box(1.72,.018,1.07,"#a63d49",.08,.014,.12,{r:.006,pat:4,c2:"#f3d2a5",s:7}),n.in([.12,1.2,ve+.03],()=>{n.box(.86,.82,.05,G.white,0,0,0,{r:.02}),n.quad(.76,.72,"#bfe3ff",0,0,.028,{pat:22,c2:"#fff4d6"}),n.box(.035,.72,.03,G.white,0,0,.035,{r:.01}),n.box(.76,.035,.03,G.white,0,.08,.035,{r:.01}),n.box(.98,.05,.13,G.white,0,-.44,.05,{r:.015});for(let _ of[-.2,-.1])for(let p of[-1,1])n.box(.34,.01,.012,"#8d97b4",p*.19,_-.05,.035,{r:.004});n.sweep([[-.62,.5,.09],[.62,.5,.09]],[.014,.014],G.wood2,{seg:6,n:1});for(let _ of[-1,1])n.sweep([[_*.47,.48,.085],[_*.49,0,.085],[_*.5,-.55,.085]],[[.14,.026],[.11,.03],[.125,.026]],"#f6b48f",{seg:20,n:8,rt:[1,0,0],fold:p=>1+.13*Math.cos(p*8),pat:3,su:10,sv:12,c2:G.cream})}),e(.12,.8,ve+.1,.55,2),n.in([-1,0,-.82],()=>{n.box(.36,.95,.26,G.wood2,0,.475,0,{r:.025});for(let _=0;_<3;_++)n.box(.29,.23,.02,"#6a3f22",0,.18+_*.29,.125,{r:.01}),o(-.135,.075+_*.29,.08,5,_*3+1,.19)}),n.turn([[0,0],[.05,0],[.075,.06],[.06,.13],[.035,.16],[.04,.18],[0,.18]],G.teal,-1.02,.95,-.82,{seg:12}),c(-.82,1.45,.34,.42,()=>{n.quad(.2,.2,G.coral,0,.03,.001,{pat:9}),n.quad(.24,.07,G.teal,0,-.09,.002)}),c(.98,1.36,.3,.38,()=>{for(let _=0;_<5;_++)n.in([Math.cos(_*1.257)*.055,.03+Math.sin(_*1.257)*.055,.002],()=>n.quad(.085,.085,G.pink,0,0,0,{pat:9}));n.quad(.06,.06,G.mari,0,.03,.005,{pat:9}),n.quad(.012,.13,G.leaf,0,-.09,.001)}),i(-.82,.26,.72,G.teal),i(-.02,-.5,.1,G.teal),i(.86,.02,-.62,G.coral);for(let[_,p]of[[-.82,.28],[-.02,-.48],[.86,.04]])h(_,p,.34,.034,.55);h(.34,.38,.26,.034,.5),n.turn([[0,0],[.13,0],[.12,.02],[.03,.035],[.025,.3],[.2,.32],[.215,.335],[.215,.35],[.2,.36],[0,.36]],G.wood,.33,0,.4,{seg:18}),x(.42,.36,.44,"#bfe3ff"),x(.23,.36,.36,"#bfe3ff"),n.turn([[0,0],[.03,0],[.04,.04],[.02,.075],[.024,.09],[0,.09]],G.blue,.33,.36,.33,{seg:10});for(let _=0;_<3;_++)n.sweep([[.33,.44,.33],[.3+_*.03,.53+_%2*.03,.33]],[.004,.004],G.leaf,{seg:4,n:1}),n.ball(.3+_*.03,.545+_%2*.03,.33,.022,_%2?G.mari:G.coral,7,5)}),yield,t("notice",()=>{r(.05,.1),n.in([.13,1.24,ve+.04],()=>{n.box(1.12,.84,.05,G.wood2,0,0,0,{r:.025}),n.quad(1.03,.75,"#d9a970",0,0,.0262);let _=(p,N,z)=>n.ball(p,N,.045,.016,z,6,5);for(let[p,N,z,B,J,Z]of[[.02,.17,.54,.34,G.paper,G.coral],[.02,-.2,.52,.27,"#ffd9e0",G.blue],[-.4,.2,.18,.24,"#ffe3a8",G.blue],[-.4,-.12,.18,.22,G.paper,G.coral],[.42,.2,.16,.22,"#cfe8d6",G.coral],[.42,-.13,.16,.24,"#ffe3a8",G.mari]])if(n.box(z,B,.012,J,p,N,.034,{r:.004}),_(p-(z>.3?z/2-.035:0),N+B/2-.03,Z),z<.3)for(let tt=0;tt<4;tt++)n.quad(z*.62-tt%2*.03,.01,"#a2a7b8",p-tt%2*.015,N+.03-tt*.032,.0415)}),n.in([.6,0,-.7],()=>{h(0,0,.26);for(let _=0;_<3;_++)n.sweep([[Math.sin(_*2.09)*.1,.36,Math.cos(_*2.09)*.1],[Math.sin(_*2.09)*.16,0,Math.cos(_*2.09)*.16]],[.018,.016],G.wood2,{seg:6,n:1});n.turn([[0,.33],[.09,.34],[.17,.43],[.185,.52],[.14,.62],[.075,.66],[.075,.69],[.1,.71],[.095,.725],[0,.72]],G.terra,0,0,0,{seg:18}),n.turn([[0,.725],[.1,.73],[.08,.76],[.02,.77],[.02,.79],[0,.79]],G.steel,0,0,0,{seg:14}),n.turn([[0,.79],[.028,.79],[.034,.85],[.028,.85],[0,.8]],"#e4e9f2",0,0,0,{seg:10})}),e(-.62,0,-.75,1.2,0),h(-.62,-.75,.22)}),yield,t("discussion",()=>{r(-.95,.2),n.in([-.52,0,.1],()=>{h(0,.05,1,.014,.55,.42),n.box(1.56,.06,.56,G.wood,0,.52,.06,{r:.028,k:2,pat:6,c2:G.wood2,s:3});for(let[_,p]of[[-1,-1],[1,-1],[-1,1],[1,1]])n.box(.065,.5,.065,G.wood2,_*.7,.25,.06+p*.2,{r:.02});for(let[_,p,N]of[[-.5,.02,.1],[-.08,-.02,-.12],[.36,.03,.06],[-.28,.2,.3],[.13,.19,-.2]])l(_,.553,p,{ry:N});n.box(.17,.035,.23,G.blue,.6,.57,.1,{r:.008,ry:.2}),n.box(.16,.03,.22,G.terra,.605,.602,.1,{r:.008,ry:-.05}),n.turn([[0,0],[.05,0],[.055,.1],[.035,.14],[.03,.17],[.036,.18],[0,.18]],"#d5e6f5",-.64,.55,-.06,{seg:12}),x(-.5,.55,.24,"#bfe3ff");for(let _ of[-.18,.28])n.sweep([[_,.562,.2],[_+.09,.565,.24]],[.007,.005],G.blue,{seg:5,n:1})});for(let[_,p,N]of[[-1.02,-.44,.12],[-.54,-.48,0],[-.06,-.44,-.05],[-1.1,.64,1],[.9,.7,-1.05]])i(_,p,N,G.blue),h(_,p,.32,.014,.5);n.in([.42,1.2,ve+.05],()=>{n.box(.7,1.02,.04,G.wood2,0,0,0,{r:.02}),n.box(.62,.94,.02,G.paper,0,0,.02,{r:.006}),n.box(.22,.06,.035,we,0,.47,.03,{r:.014}),n.quad(.26,.04,we,-.13,.36,.032),[[.46,.27],[.44,.18],[.36,-.13],[.44,-.22],[.34,-.31],[.4,-.4]].forEach(([_,p])=>n.quad(_,.022,"#98a1bb",-.27+_/2,p,.032))}),n.in([-.72,1.5,ve+.08],()=>{n.box(.6,.035,.16,G.wood2,0,-.06,0,{r:.01}),o(-.27,-.04,0,9,2,.2),n.turn([[0,0],[.04,0],[.055,.05],[.03,.11],[.034,.12],[0,.12]],G.coral,.23,-.04,0,{seg:10})})}),yield,t("desk",()=>{r(0,.2),n.in([.3,0,ve+.17],()=>{n.box(.86,1.62,.28,G.blue,0,.81,0,{r:.03});for(let _=0;_<4;_++){n.box(.78,.32,.02,G.deep,0,.24+_*.385,.135,{r:.01}),n.box(.78,.02,.24,G.blue,0,.075+_*.385,.05,{r:.006});for(let p=0;p<9;p++){let N=[G.cream,G.terra,G.mari,G.sky,G.teal,G.pink][(_*2+p*5)%6];n.box(.07,.27,.17,N,-.34+p*.083,.225+_*.385,.09,{k:0,rz:(_*3+p)%7===6?.07:0}),n.box(.035,.05,.004,G.white,-.34+p*.083,.27+_*.385,.177,{r:.002})}}}),n.box(.86,.6,.34,G.wood,.28,.31,.02,{r:.04,k:2,pat:6,c2:G.wood2,s:4}),n.box(.96,.05,.46,G.cream,.28,.635,.02,{r:.024,k:2}),n.box(.24,.16,.02,G.wood2,.1,.42,.196,{r:.02}),n.box(.24,.16,.02,G.wood2,.44,.42,.196,{r:.02}),h(.28,.08,.62,.013,.5,.34);for(let _=0;_<4;_++)n.box(.25,.012,.18,_%2?G.paper:"#f4ead6",.1,.667+_*.012,.04,{r:.003,ry:.06*(_%3)});n.turn([[0,0],[.042,0],[.042,.022],[.018,.035],[.018,.07],[.03,.095],[.02,.115],[0,.118]],G.maroon,.36,.66,.1,{seg:12}),n.box(.11,.022,.08,we,.5,.67,.1,{r:.008}),n.box(.09,.006,.06,G.blue,.5,.682,.1,{r:.002}),n.in([-.45,1.3,ve+.035],()=>{n.box(.36,.28,.035,G.mari,0,0,0,{r:.012}),n.quad(.3,.22,G.paper,0,0,.019),n.quad(.14,.018,G.blue,0,.06,.021),n.quad(.2,.01,"#9aa3bd",0,.02,.021),n.quad(.17,.01,"#9aa3bd",0,-.01,.021),n.quad(.05,.05,G.maroon,.08,-.06,.021,{pat:9}),n.quad(.09,.008,we,-.07,-.07,.021)}),e(-.56,0,-.8,1.1,1)}),yield,t("doctors",()=>{r(0,.35),n.box(1.72,.1,.02,G.wood2,0,1.12,ve+.03,{r:.01}),n.box(1.72,.035,.2,G.wood2,0,1.18,ve+.1,{r:.01}),o(-.8,1.2,ve+.1,8,4,.21),o(.3,1.2,ve+.1,10,1,.2),n.in([-.16,1.2,ve+.12],()=>{let _="#c58a58";n.ball(0,.07,0,[.065,.07,.055],_,10,7),n.ball(0,.175,.005,[.058,.054,.052],_,10,7);for(let p of[-1,1])n.ball(p*.045,.222,0,.021,_,7,5),n.ball(p*.06,.09,.03,[.022,.036,.022],_,6,5),n.ball(p*.036,.018,.045,[.026,.022,.034],_,7,5),n.ball(p*.021,.186,.053,.0065,we,5,4);n.ball(0,.165,.052,[.022,.017,.014],"#ecd0a8",7,5)}),c(-.62,1.62,.26,.22,()=>n.quad(.12,.12,G.coral,0,0,.001,{pat:9})),c(.5,1.63,.3,.22,()=>{n.quad(.2,.05,G.teal,0,-.05,.001),n.quad(.07,.07,G.mari,.04,.03,.001,{pat:9})}),h(0,-.36,.98,.013,.6,.42),n.box(1.8,.2,.52,G.blue,0,.2,-.42,{r:.07,k:2}),n.box(1.8,.5,.17,G.blue,0,.5,-.7,{r:.075,k:2});for(let _ of[-1,1])n.box(.13,.36,.54,G.deep,_*.88,.33,-.42,{r:.06,k:2});for(let _ of[-.72,.72])for(let p of[-.6,-.24])n.box(.05,.1,.05,G.dark,_,.05,p,{r:.012});for(let _=-1;_<2;_++)n.box(.54,.1,.44,"#3348ea",_*.56,.31,-.38,{r:.045,k:2});n.in([.02,0,.5],()=>{h(0,0,.55,.013,.5,.26),n.box(.86,.045,.34,G.wood,0,.3,0,{r:.02,pat:6,c2:G.wood2,s:4});for(let[_,p]of[[-1,-1],[1,-1],[-1,1],[1,1]])n.box(.045,.28,.045,G.wood2,_*.36,.14,p*.12,{r:.014});n.in([-.18,.322,0,.35],()=>{n.turn([[0,0],[.075,0],[.092,.03],[.088,.085],[.06,.125],[.03,.135],[.03,.145],[.012,.15],[.014,.17],[0,.175]],"#aab3c4",0,0,0,{seg:16}),n.sweep([[.075,.05,0],[.12,.07,0],[.142,.12,0]],[.022,.016,.012],"#aab3c4",{seg:7,n:5}),n.sweep([[-.065,.115,0],[-.05,.2,0],[.05,.2,0],[.065,.115,0]],[.009,.009],we,{seg:5,n:9})});for(let[_,p]of[[.04,.06],[.13,-.05],[.22,.06]])x(_,.322,p);n.turn([[0,0],[.06,0],[.085,.014],[.08,.02],[0,.012]],G.cream,.34,.322,-.01,{seg:14});for(let _=0;_<4;_++)n.ball(.32+_%2*.04,.342,-.03+(_>>1)*.04,[.024,.01,.024],"#d79a52",7,4)})}),yield,n.room=6;{let[_,p,N]=_n.online,z=(_+N)/2,B=N-_;n.in([z,p,Ri],()=>{n.box(B+.1,.08,1.46,G.white,0,-.02,.7,{r:.03}),n.quad(B-.06,1.34,"#cf9561",0,.024,.7,{rx:-Math.PI/2,pat:6,c2:"#b67b49",su:6,sv:4}),n.box(B+.06,1.02,.09,"#f3a98a",0,.5,0,{r:.03,k:2}),n.box(.09,1.02,1.38,"#f3a98a",B/2,.5,.68,{r:.03,k:2}),n.quad(B-.04,1,"#ffd7bd",0,.51,.048),n.quad(1.34,1,"#ffc9aa",B/2-.048,.51,.7,{ry:-Math.PI/2});for(let J of[-1,1])n.box(B/2+.2,.07,.26,G.terra,J*(B/4+.02),1.2,.03,{r:.03,rz:-J*.36,pat:2,c2:"#b24d30",s:14});n.grid(1,1,(J,Z)=>[(J-.5)*B*(1-Z)*1,1+Z*.38,.03],"#f3a98a",{wrap:!1}),n.in([0,1.38,.2],()=>{n.box(.05,.05,.12,we,0,.035,-.06,{r:.015}),n.turn([[0,-.075],[.055,-.06],[.075,-.015],[.062,.03],[0,.05]],"#c9f04d",0,0,0,{seg:12,pat:21})}),n.in([-.62,0,.5],()=>{n.box(.62,.2,.9,G.wood2,0,.12,0,{r:.03}),n.box(.6,.12,.88,"#fff3df",0,.26,0,{r:.05,k:2}),n.box(.63,.07,.6,G.teal,0,.31,.15,{r:.032,k:2,pat:4,c2:"#ffe3b0",s:12}),n.box(.42,.09,.2,G.white,0,.35,-.3,{r:.043,k:2})}),n.in([-.52,.72,.06],()=>{n.box(.44,.38,.04,G.white,0,0,0,{r:.015}),n.quad(.37,.31,"#bfe3ff",0,0,.0215,{pat:22,c2:"#fff4d6"}),n.box(.025,.31,.02,G.white,0,0,.025,{r:.006})}),n.box(.3,.03,.14,G.wood2,-.02,.9,.11,{r:.013}),e(-.02,.91,.11,.42,2),n.in([.62,0,.52,-.42],()=>{h(0,0,.45,.03,.5,.36),n.box(.7,.045,.46,G.wood,0,.5,0,{r:.02});for(let[J,Z]of[[-1,-1],[1,-1],[-1,1],[1,1]])n.box(.04,.48,.04,G.wood2,J*.31,.25,Z*.18,{r:.012});n.box(.2,.015,.13,"#aeb7ca",0,.53,-.1,{r:.006}),n.box(.04,.12,.03,"#aeb7ca",0,.58,-.12,{r:.01}),n.box(.6,.4,.03,we,0,.8,-.1,{r:.014}),n.quad(.56,.36,"#2f47e6",0,.8,-.083),n.box(.26,.014,.1,"#eef0f6",-.03,.53,.08,{r:.005}),n.turn([[0,0],[.032,0],[.04,.08],[.034,.08],[.03,.07],[0,.07]],J=>J>2?"#b5713a":"#e4e9f2",.27,.523,.1,{seg:12})}),n.in([.08,0,.72,.62],()=>{i(0,-.02,0,G.blue)})})}n.room=-1,e(-.2,qe,4.75,.55,2),e(4.3,qe,4.85,.7,0);let y={use:_=>{n=_},auto:E,dog:C,cat:()=>{let _="#f1dcc0";n.ball(0,.05,0,[.13,.065,.09],_,12,7),n.ball(.1,.075,.055,[.055,.048,.05],_,9,7);for(let p of[-1,1])n.sweep([[.1+p*.028,.11,.05+p*-.01],[.1+p*.036,.142,.048]],[[.018,.012],[.004,.004]],"#d98d55",{seg:5,n:1});n.sweep([[-.11,.03,.03],[-.08,.025,.1],[.03,.025,.105]],[.02,.02,.014],"#d98d55",{seg:6,n:6}),n.ball(-.03,.075,-.005,[.075,.045,.07],"#d98d55",9,6)},fan:()=>{n.turn([[0,-.24],[.05,-.235],[.085,-.2],[.05,-.165],[0,-.16]],G.white,0,0,0,{seg:12});for(let _=0;_<3;_++)n.in([0,-.2,0,_*2.094+.5],()=>n.box(.42,.012,.1,G.wood,.27,0,0,{r:.005,rx:.12}))},door:_=>{n.box(.41,1.4,.035,"#a9c0ff",_*.205,.72,0,{r:.012});for(let p of[.02,.39])n.box(.045,1.42,.05,G.blue,_*p,.72,0,{r:.012});for(let p of[.03,.5,1.41])n.box(.41,.05,.05,G.blue,_*.205,p,0,{r:.012});n.box(.025,.17,.09,G.mari,_*.33,.66,0,{r:.01})},cert:()=>{n.box(.34,.25,.012,G.mari,0,0,0,{r:.005}),n.quad(.31,.22,G.paper,0,0,.0075),n.quad(.15,.02,G.blue,0,.065,.009),n.quad(.21,.01,"#9aa3bd",0,.025,.009),n.quad(.17,.01,"#9aa3bd",0,-.005,.009),n.quad(.055,.055,G.maroon,.085,-.06,.009,{pat:9}),n.quad(.09,.009,we,-.07,-.07,.009)},pen:()=>n.sweep([[0,.03,.05],[0,-.05,.12]],[.013,.007],G.blue,{seg:6,n:1}),slip:()=>{n.box(.2,.15,.006,"#ffd9e0",0,0,0,{k:0});for(let _=0;_<3;_++)n.quad(.13-_*.03,.012,"#a35b6b",-.01,.035-_*.034,.005)},bubble:()=>{n.sweep([[0,.05,-.004],[-.015,-.045,-.004]],[[.05,.02],[.006,.006]],G.white,{seg:6,n:1,pat:23}),n.ball(0,.15,0,[.2,.125,.025],G.white,18,8,null,23);let _=n.line;n.line=!1;for(let p=-1;p<2;p++)n.ball(p*.085,.15,.026,[.026,.026,.012],G.blue,8,5,null,23);n.line=_},tile:_=>{let p=[["#ffd9bd","#e3a878","#1d1714","#cf6140"],["#dfe4ff","#c98a5a","#1d1714","#1d7f78"],["#ffe6b8","#f0be90","#3b2419","#77336a"],["#d3efe0","#9c623b","#4a4240","#fffdf8"]][_];n.quad(.25,.155,p[0],0,0,0),n.quad(.13,.13,p[3],0,-.075,.0015,{pat:9}),n.quad(.25,.03,"#2f47e6",0,-.092,.002),n.quad(.098,.1,p[2],0,.02,.0025,{pat:9}),n.quad(.078,.082,p[1],0,.006,.0035,{pat:9});for(let N of[-1,1])n.quad(.011,.015,we,N*.016,.008,.0045,{pat:9})},ring:()=>{let _=n.line;n.line=!1,n.turn([[.1,0],[.1,.012],[.135,.012],[.135,0]],"#ffffff",0,0,0,{seg:22}),n.line=_}},T=[],L=(_,p,N,z,B,J)=>{let Z=In.indexOf(p),[tt,Q,ut]=_n[p],ft=(tt+ut)/2+N;T.push({id:_,room:p,q:Z,ry:B,o:J,k:J.size||1,pos:[ft,Q+(J.lift||0),z]}),!J.still&&(n.room=Z,!J.sit&&!J.free&&h(ft,z,.27,Q+.016,.62,.22))},O=[[.23,.52,.12],[.1,.58,.3]],U=(_,p)=>({1:[[.23,.5,.1],_],[-1]:[[-.23,.5,.1],p]});return L("desklady","reception",-.2,-.72,.1,{skin:vn.c,hair:ni,style:"back",bun:1,gajra:1,lash:1,bindi:1,ring:G.mari,wear:"sari",top:G.teal,c2:G.mari,pallu:2,c3:"#c8791f",sleeve:G.maroon,sleeveLen:.5,arms:{1:[[.24,.62,.1],[.13,.765,.27]],[-1]:[[-.24,.62,.1],[-.1,.765,.27]]}}),L("me","reception",0,0,0,{free:1,skin:vn.b,hair:ni,style:"part",plait:1,lash:1,wear:"kurta",hem:.36,top:G.coral,pat:4,c2:"#fff1d6",leg:"#39508c",bag:"#2f49c9",ph:1,size:.98}),L("asker","consulting",-.82,.28,.65,{sit:1,skin:vn.a,hair:_g,style:"part",long:.02,lash:1,wear:"kurta",top:G.blue,pat:3,c2:"#dfe4ff",leg:G.cream,dupatta:G.cream,arms:{1:[[.22,.5,.12],[.075,.535,.27]],[-1]:[[-.23,.49,.1],[-.09,.47,.25]]}}),L("patient","consulting",.86,.04,-.55,{sit:1,skin:vn.c,hair:"#2b2320",style:"short",sweepSide:1,quiff:.03,tache:1,old:1,wear:"shirt",top:"#e9d3b2",pat:1,c2:"#b5683f",su:12,sv:9,leg:"#6d5a4b",collar:"#e9d3b2",sandal:1,shoe:G.dark,wide:1.06,sleeveLen:.58,arms:U([.05,.46,.27],[-.045,.475,.285])}),n.room=1,n.in([-.72,0,.28,.65],()=>n.in([.01,.505,.33,0,-1.05,.08],()=>{n.box(.21,.28,.012,G.wood2,0,0,0,{r:.006}),n.quad(.18,.24,G.paper,0,-.008,.0075);for(let _=0;_<4;_++)n.quad(.12-_%2*.03,.008,"#9aa3bd",-.012,.06-_*.036,.009);n.box(.07,.02,.02,G.steel,0,.135,.008,{r:.006})})),L("nright","notice",.66,-.02,-.62,{skin:vn.c,hair:ni,style:"short",quiff:.055,wear:"shirt",top:G.terra,leg:"#33415f",collar:G.terra,sleeveLen:.55,bag:"#7a5a3e",size:1.02}),L("unsure","discussion",-.54,-.46,.06,{sit:1,skin:vn.b,hair:ni,style:"part",plait:-1,lash:1,wear:"kurta",top:"#e4596b",pat:3,c2:"#ffe6cf",leg:G.cream,arms:U([.1,.58,.3],[-.1,.58,.3])}),L("d2","discussion",-1.02,-.42,.3,{sit:1,skin:vn.d,hair:ni,style:"back",bun:1,band:G.coral,lash:1,wear:"kurta",top:"#f4c9a4",pat:2,c2:G.teal,leg:G.teal,glasses:"#7a3b2a",arms:U([.1,.58,.3],[-.1,.58,.3])}),L("d3","discussion",-.06,-.42,.1,{sit:1,skin:vn.e,hair:ni,style:"short",quiff:.04,sweepSide:-1,wear:"shirt",top:"#5871d8",leg:"#33415f",collar:"#5871d8",sleeveLen:.55,arms:U([.1,.58,.3],[-.1,.58,.3])}),L("d4","discussion",-1.08,.62,1,{sit:1,skin:vn.c,hair:ni,cover:"#8fb9c9",coverPat:3,cover2:"#ffffff",lash:1,wear:"kurta",top:"#5d8ea3",leg:"#33415f",scarf:"#8fb9c9",dpat:3,d2:"#ffffff",arms:U([.1,.56,.3],[-.1,.56,.3])}),L("psych","discussion",1.05,-.15,-.45,{free:1,skin:vn.c,hair:"#4a4240",brow:"#3a302c",style:"back",bun:1,bunY:-.03,lash:1,old:1,bindi:1,ring:G.mari,glasses:"#2b2320",wear:"kurta",hem:.33,top:G.maroon,pat:3,c2:G.mari,leg:G.cream,coat:1,size:1.04}),L("clerk","desk",.36,-.36,-.18,{skin:vn.b,hair:ni,style:"part",bun:1,bunY:-.12,band:G.teal,lash:1,bindi:1,ring:"#fff3df",wear:"kurta",top:"#7a86d9",pat:4,c2:"#fff3df",dupatta:G.mari,dpat:3,d2:G.cream,leg:G.cream,arms:{1:[[.24,.62,.1],[.14,.72,.27]],[-1]:[[-.24,.64,.12],[-.1,.72,.29]]}}),L("doc1","doctors",-.57,-.36,.2,{sit:1,lift:.03,skin:vn.b,hair:ni,style:"part",long:-.04,lash:1,wear:"kurta",top:G.teal,leg:G.cream,coat:1,arms:U([.05,.51,.25],[-.05,.51,.25])}),L("doc2","doctors",0,-.36,0,{sit:1,lift:.03,skin:vn.c,hair:"#b9b6b8",brow:"#7d787a",style:"short",sweepSide:1,quiff:.03,tache:1,old:1,glasses:"#2b2320",wear:"shirt",top:"#cfe0f5",leg:"#4b5163",collar:"#cfe0f5",arms:U([.11,.485,.27],[-.11,.485,.27])}),L("doc3","doctors",.57,-.36,-.12,{sit:1,lift:.03,skin:vn.e,hair:ni,turban:"#c9503a",beard:1,wear:"shirt",top:"#fff3df",leg:"#33415f",coat:1,arms:U([.11,.485,.27],[-.07,.56,.27])}),L("homegirl","online",.08,Ri+.72,.62,{sit:1,skin:vn.b,hair:ni,style:"back",pony:1,lash:1,wear:"kurta",top:G.blue,pat:3,c2:"#ffd9bd",leg:G.cream,arms:U([.12,.54,.28],[-.09,.54,.28])}),{all:T,parts:y,fans:s}}var Ye=(n,t,e)=>new Y(n,t,e),Yo=(n,t)=>new Ge().setFromRotationMatrix(new Qt().makeBasis(n,t,n.clone().cross(t))),Ii=Ye(),us=Ye(),Mn=Ye(),Ji=Ye(),Pc=Ye(),Lu=Ye(),Du=Ye(),Lc=Ye(),Dc=new Ge,wy=new Ge,yg=new Ge,Nu=new Ge,vg=new Qt,Ks=n=>(n=(n+Math.PI)%(Math.PI*2),(n<0?n+Math.PI*2:n)-Math.PI),Zo=class{constructor(t,e){Object.assign(this,{d:t,id:t.id,o:t.o,i:e,room:t.room,k:t.k,seed:e*1.73});let i=this.J=Ic(t.o),s=(c,f,x=[0,0,0])=>{let h=new ze;return h.position.set(f[0]-x[0],f[1]-x[1],f[2]-x[2]),c.add(h),h};this.root=new ze;let r=this.pelvis=s(this.root,i.pelvis),a=this.spine=s(r,i.spine,i.pelvis),o=this.head=s(a,i.head,i.spine);o.rotation.order=a.rotation.order="YXZ",this.arm={},this.leg={};let l=[r,a,o];for(let c of[-1,1]){let f=s(a,i.S(c),i.spine),x=s(f,i.E(c),i.S(c)),h=s(x,i.H(c),i.E(c));l.push(f,x,h);let d=Ye(...i.S(c)),g=Ye(...i.E(c)),M=Ye(...i.H(c)),u=g.distanceTo(d),m=M.distanceTo(g),A=g.clone().sub(d).normalize(),P=M.clone().sub(g).normalize(),S=M.clone().sub(d).normalize(),w=g.clone().sub(d);w.addScaledVector(S,-w.dot(S)).normalize();let E=S.clone().cross(w).negate(),C=t.o.arms?.[c],y=C?C[1]:[c*.215,.415+i.Y,.05],T=C?Ye(...C[0]).sub(Ye((d.x+y[0])/2,(d.y+y[1])/2,(d.z+y[2])/2)).normalize():Ye(c*.7,-.25,-.7);this.arm[c]={u:f,f:x,h,S:d,l1:u,l2:m,b1:Yo(A,E).invert(),b2:Yo(P,E).invert(),f0:P,rest:Ye(...y),at:Ye(...y),to:Ye(...y),pole:T.clone(),pole0:T,poleTo:T.clone(),dir:Ye(0,0,1),dw:0,dwTo:0,dirTo:Ye(0,0,1),roll:0,rollTo:0,world:null}}for(let c of[-1,1]){let f=s(r,i.T(c),i.pelvis),x=s(f,i.K(c),i.T(c));l.push(f,x),this.leg[c]={t:f,sh:x}}this.bones=l,this.root.updateMatrixWorld(!0),this.c={sit:0,lean:0,side:0,twist:0,hy:0,hp:0,ht:0},this.t={...this.c},this.face=[...Rc.listening],this.faceTo="listening",this.lx=this.ly=0,this.shut=0,this.next=1+this.seed%4,this.phase=0,this.amp=0,this.v=0,this.path=null,this.yaw=t.ry,this.yawTo=null,this.p=Ye(...t.pos),this.lookAt=null,this.nodT=-9,this.key="",this.home=[...t.pos],this.home.ry=t.ry,this.settled=!1,this.root.scale.setScalar(t.k),this.y0=this.p.y}hand(t,e,{dir:i,roll:s=0,pole:r,world:a}={}){let o=this.arm[t];return!e&&!a?(o.to.copy(o.rest),o.dwTo=0,o.rollTo=0,o.poleTo.copy(o.pole0),o.world=null,this):(e&&o.to.set(...e),o.world=a||null,o.dwTo=i?1:0,i&&o.dirTo.set(...i).normalize(),o.rollTo=s,o.poleTo.copy(r?Ye(...r).normalize():o.pole0),this)}both(t){for(let e of[-1,1])t(e);return this}feel(t){return this.faceTo=t,this}wave(t=1,e=1){return this.waving=t?e:0,t||this.hand(e),this}namaste(t=1){return this.waving=0,this.both(e=>t?this.hand(e,[e*.026,.7+this.J.Y,.2],{dir:[0,1,.22],roll:e*1.5,pole:[e,-.35,-.1]}):this.hand(e))}relax(){return this.waving=0,this.talk=0,this.writes=0,this.both(t=>this.hand(t)),Object.assign(this.t,{lean:0,side:0,twist:0,ht:0}),this}nod(t){return this.nodT=t,this}walk(t,e){this.path=t,this.vmax=e,this.len=0,this.face1=!1;for(let i=1;i<t.length;i++)this.len+=Math.hypot(t[i][0]-t[i-1][0],t[i][1]-t[i-1][1],t[i][2]-t[i-1][2]);return this.s=0,this.yawTo=null,this}headWorld(t){return t.set(this.p.x,this.p.y+(this.J.head[1]+Se-this.c.sit*.115)*this.k,this.p.z)}update(t,e,i,s){let r=!1,a=this.c,o=this.t,l=U=>1-Math.exp(-t*U),c=0,f=0;if(this.path){let U=this.path,_=this.len-this.s,p=Math.min(this.vmax,Math.sqrt(2*3.2*Math.max(0,_))+.05),N=this.v;this.v+=xe(p-this.v,-t*7,t*4.2),f=(this.v-N)/Math.max(t,.001),this.s=Math.min(this.len,this.s+this.v*t);let z=Z=>{let tt=xe(Z,0,this.len);for(let Q=1;Q<U.length;Q++){let ut=Math.hypot(U[Q][0]-U[Q-1][0],U[Q][1]-U[Q-1][1],U[Q][2]-U[Q-1][2]);if(tt<=ut||Q===U.length-1){let ft=ut?xe(tt/ut):1;return[0,1,2].map(Ht=>U[Q-1][Ht]+(U[Q][Ht]-U[Q-1][Ht])*ft)}tt-=ut}return U[0]},B=z(this.s),J=z(this.s+.16);if(!this.face1&&this.len-this.s>.1){let Z=J[0]-B[0],tt=J[2]-B[2];Z*Z+tt*tt>1e-5&&(this.yaw+=Ks(Math.atan2(Z,tt)-this.yaw)*l(11)),c=xe((J[1]-B[1])/.16,-1,1)}this.p.set(...B),this.s>=this.len-.004&&(this.path=null,this.v=0,this.stop=e),r=!0}if(this.drive&&(r=!0,this.v+=(this.drive.v-this.v)*l(9),this.drive.v&&(this.yaw+=Ks(this.drive.yaw-this.yaw)*l(11)),this.v<.03&&!this.drive.v&&(this.v=0,this.drive=null)),this.yawTo!=null){let U=Ks(this.yawTo-this.yaw);this.yaw+=U*l(8),Math.abs(U)<.01?this.yawTo=null:r=!0}let x=xe(this.v/1.25,0,1.25);this.amp+=(x-this.amp)*l(12),this.amp>.01&&(r=!0),this.phase+=this.v*t/(.86+this.v*.16)*Math.PI*2/this.k;let h=this.phase,d=this.amp,g=Math.sin(h);this.yaw=Ks(this.yaw);for(let U in a){let _=o[U]-a[U];a[U]+=_*l(U==="sit"?8:7),Math.abs(_)>.004&&(r=!0)}let M=s?0:Math.sin(e*1.7+this.seed),u=a.sit;this.root.position.set(this.p.x,this.p.y,this.p.z),this.root.rotation.y=this.yaw;let m=this.stop?Math.exp(-(e-this.stop)*7)*Math.sin((e-this.stop)*13)*.07:0;this.pelvis.position.y=this.J.pelvis[1]-u*.115-.5*(1-Math.cos(.5*d*g))*.9+Math.abs(Math.cos(h))*.012*d,this.pelvis.position.z=-u*.02,this.pelvis.rotation.set(0,g*.1*d,Math.cos(h)*.035*d),this.spine.rotation.set(a.lean+.07*d+xe(f,-6,6)*.012-m+M*.006,a.twist-g*.2*d,a.side-Math.cos(h)*.05*d),this.spine.scale.setScalar(1+M*.006);for(let U of[-1,1]){let _=h+(U>0?0:Math.PI),p=Math.sin(_)*.52*d+(c>0?Math.max(0,Math.cos(_))*.35*d*c:0),N=(Math.max(0,Math.cos(_+.3))*(.95+Math.max(0,c)*.4)+.05)*d,z=this.leg[U];z.t.rotation.x=-p*(1-u)-u*1.2,z.sh.rotation.x=N*(1-u)+u*1.2}let A=a.hy,P=a.hp,S=this.lookAt==="cam"?i:typeof this.lookAt=="function"?this.lookAt():this.lookAt?.headWorld?this.lookAt.headWorld(Ii):this.lookAt,w=o.hy,E=o.hp;if(S){this.headWorld(us);let U=S.x-us.x,_=S.y-us.y,p=S.z-us.z,N=Ks(Math.atan2(U,p)-this.yaw-a.twist);if(w=xe(N,-1.15,1.15)*(Math.abs(N)>2.4?.3:1),!this.path&&Math.abs(Ks(this.yaw))<1.35){let z=this.id==="homegirl"?.85:1,B=this.yaw+a.twist;w=xe(B+w,-z,z)-B}E=xe(-Math.atan2(_,Math.hypot(U,p)),-.5,.55)}this.gy=(this.gy??0)+(w-(this.gy??0))*l(6),this.gp=(this.gp??0)+(E-(this.gp??0))*l(6),(Math.abs(w-this.gy)>.02||Math.abs(E-this.gp)>.02)&&(r=!0);let C=e-this.nodT,y=C>0&&C<.9?Math.sin(C*Math.PI/.45)*.13*Math.sin(C*Math.PI/.9):0;y&&(r=!0),this.head.rotation.set(this.gp*.72+y-.05*d+Math.sin(h*2)*.02*d,this.gy*.82+g*.08*d+(s?0:Math.sin(e*.43+this.seed*2)*.025),a.ht+(s?0:Math.sin(e*.6+this.seed)*.012));for(let U of[-1,1]){let _=this.arm[U];this.waving===U&&(_.to.set(U*.3+Math.sin(e*9.5)*.05,1+this.J.Y-u*0,.14),_.dirTo.set(Math.sin(e*9.5)*.35+U*.1,1,.05).normalize(),_.dwTo=1,_.rollTo=0,_.poleTo.set(U,-.7,-.1).normalize(),r=!0),_.world&&(this.spine.updateWorldMatrix(!0,!1),_.world(Ii),Ii.applyMatrix4(vg.copy(this.spine.matrixWorld).invert()),_.to.set(Ii.x,Ii.y+this.J.spine[1],Ii.z)),_.at.distanceToSquared(_.to)>2e-5&&(r=!0),_.at.lerp(_.to,l(_.world?13:9)),_.pole.lerp(_.poleTo,l(8)),_.dir.lerp(_.dirTo,l(9)),_.dw+=(_.dwTo-_.dw)*l(9),_.roll+=(_.rollTo-_.roll)*l(9),Mn.copy(_.at),d>.01&&(Mn.z+=Math.sin(h+(U>0?Math.PI:0))*.15*d*(1-_.dw),Mn.y+=.05*d*(1-_.dw)*Math.min(1,this.v/2)),this.writes===U&&(Mn.x+=Math.sin(e*13)*.012,Mn.y+=Math.sin(e*17)*.005,r=!0),this.talk&&U===1&&_.dw<.5&&(Mn.y+=.05+Math.sin(e*3.1)*.03,Mn.z+=.03),Mn.sub(_.S);let p=xe(Mn.length(),.09,_.l1+_.l2-.003);Mn.normalize();let N=xe((_.l1*_.l1+p*p-_.l2*_.l2)/(2*_.l1*p),-1,1),z=Math.sqrt(1-N*N);Ji.copy(_.pole),Ji.addScaledVector(Mn,-Ji.dot(Mn)),Ji.lengthSq()<1e-6&&Ji.set(U,0,0),Ji.normalize(),Pc.copy(Mn).multiplyScalar(N*_.l1).addScaledVector(Ji,z*_.l1),Lu.copy(Pc).normalize(),Du.copy(Mn).multiplyScalar(p).sub(Pc).normalize(),Lc.crossVectors(Mn,Ji).negate().normalize();let B=Yo(Lu,Lc).multiply(_.b1),J=Yo(Du,Lc).multiply(_.b2);_.u.quaternion.copy(B),_.f.quaternion.copy(Nu.copy(B).invert()).multiply(J),_.dw>.01?(Ii.copy(_.f0).applyQuaternion(J),us.copy(Ii).lerp(_.dir,_.dw).normalize(),Dc.setFromUnitVectors(Ii,us).multiply(J),_.roll&&Dc.premultiply(yg.setFromAxisAngle(us,_.roll*_.dw)),_.h.quaternion.copy(Nu.copy(J).invert()).multiply(Dc)):_.h.quaternion.identity()}let T=Rc[this.faceTo],L=l(9),O=0;for(let U=0;U<12;U++){let _=T[U]-this.face[U];this.face[U]+=_*L,O=Math.max(O,Math.abs(_))}return O>.02&&(r=!0),this.next-=t,s?this.shut=0:this.next<0&&(this.shut=1,this.next<-.11&&(this.shut=0,this.next=2.4+(e*7.3+this.seed*3)%3.2)),this.talk&&(r=!0),r}look(t){let e=this.talk?this.face.slice():this.face;if(this.talk){let r=Math.max(0,Math.sin(t*11)*.6+Math.sin(t*17.3)*.4);e[8]=.12+r*.62,e[7]=.5+r*.12,e[9]=0}let i=xe(this.gy*1.1,-1,1),s=xe(-this.gp*1.6,-1,1);return[e,i,s,this.shut]}};var ii=-.03,Uu=qe+.03;var Pi=kt+.006,js={reception:{z:"g",way:[],at:[-1.64,.006,.1],ry:-1},consulting:{z:"g",way:[[0,.006,.6],[.06,.02,.05]],at:[.08,.02,-.2],ry:.1,sit:[.08,.02,-.47]},notice:{z:"g",way:[],at:[1.74,.006,-.05],ry:2.45},discussion:{z:"u",way:[],at:[-1.1,Pi,.86],ry:-1.05,sit:[-.87,Pi,.72]},desk:{z:"u",way:[],at:[-.03,Pi,.22],ry:.62},doctors:{z:"u",way:[],at:[1.5,Pi,.42],ry:1.75},online:{z:"h",way:[],at:[2.42,Uu+.02,Ri+1.12],ry:1}},Jo={g:.006,u:Pi,s:ii,h:qe},Mg=[["s","g",[[We,ii,2],[We,.006,1.5],[We,.006,kn]]],["g","u",[[Bn,.006,kn],[Bn,.006,.97],[Bn,kt/2,-.6],[Bn,kt/2,-.86],[zn,kt/2,-.86],[zn,kt/2,-.6],[zn,Pi,.97],[zn,Pi,kn]]],["s","h",[[Pn,ii,2],[Pn,ii,2.26],[Pn,ke,2.6],[Pn,ke,3.4],[Pn,qe,3.76],[Pn+.1,qe,4.3]]]],ds=["h","s","g","u"];function bg(n,t){let e=ds.indexOf(n),i=ds.indexOf(t),s=[];for(;e!==i;){let r=e<i?e+1:e-1,a=Mg.find(o=>o[0]===ds[e]&&o[1]===ds[r]||o[1]===ds[e]&&o[0]===ds[r]);s.push(...a[0]===ds[e]?a[2]:[...a[2]].reverse()),e=r}return s}function $o(n,t,e,i,s,r=[]){let a=[n,...t],o=g=>g==="g"?kn:g==="u"?kn:null,l=bg(e,s),c=l[0]||r[0]||i,f=l.at(-1)||a.at(-1),x=a.at(-1);o(e)!=null&&x[2]<kn-.12&&a.push([x[0],Jo[e],kn]),e==="h"&&x[0]>2.05&&a.push([1.75,qe,4.62]),a.push(...l);let h=r[0]||i;o(s)!=null&&h[2]<kn-.12&&(l.length||Math.abs(a.at(-1)[0]-h[0])>.05)&&a.push([h[0],Jo[s],kn]),s==="h"&&h[0]>2.05&&a.push([1.75,qe,4.62]),a.push(...r,i);let d=a.filter((g,M)=>!M||Math.hypot(g[0]-a[M-1][0],g[1]-a[M-1][1],g[2]-a[M-1][2])>.02);d.length<2&&(d=[n,i]);for(let g=0;g<2;g++){let M=[d[0]];for(let u=0;u<d.length-1;u++){let m=d[u],A=d[u+1],P=Math.hypot(m[0]-A[0],m[1]-A[1],m[2]-A[2]),S=Math.min(.25,.16/P);u&&M.push(m.map((w,E)=>w+(A[E]-w)*S)),u<d.length-2&&M.push(m.map((w,E)=>w+(A[E]-w)*(1-S)))}M.push(d.at(-1)),d=M}return d}var Sg=[{z:"g",x:[-3,Bn+.2],d:[.86,1.5],y:()=>.006},{z:"u",x:[-3,zn+.2],d:[.86,1.5],y:()=>Pi},{z:"g",x:[We-.28,We+.28],d:[1.4,2],y:()=>-.01},{z:"s",x:[-3.3,4.3],d:[1.95,2.26],y:()=>ii},{z:"g",x:[Bn-.2,Bn+.2],d:[-.6,.97],y:n=>(.97-n)/1.57*kt/2},{z:"g",x:[Bn-.2,zn+.2],d:[-.98,-.6],y:()=>kt/2},{z:"u",x:[zn-.2,zn+.2],d:[-.6,.97],y:n=>kt/2+(n+.6)/1.57*kt/2},{z:"s",x:[Pn-.38,Pn+.38],d:[2.2,2.6],y:n=>ii+(ke-ii)*Math.min(1,Math.max(0,(n-2.26)/.34))},{z:"s",x:[-3.2,4.2],d:[2.55,3.36],y:()=>ke},{z:"h",x:[Pn-.35,Pn+.35],d:[3.3,3.8],y:n=>ke+(qe-ke)*Math.min(1,Math.max(0,(n-3.36)/.4))},{z:"h",x:[.5,1.95],d:[3.75,4.95],y:()=>qe},{z:"h",x:[1.9,3.9],d:[4.35,4.75],y:()=>Uu}];function Fu(n,t,e){let i=null,s=.3;for(let r of Sg)if(n>=r.x[0]&&n<=r.x[1]&&e>=r.d[0]&&e<=r.d[1]){let a=r.y(e),o=Math.abs(a-t);o<s&&(s=o,i={y:a,z:r.z})}return i}var Ou=[["u",Pi,-3,kr,.86,1.5],["g",.006,-3,kr,.86,1.5],["s",ii,-3.3,4.3,1.75,2.26],["s",ke,-3.3,4.3,2.5,3.36],["h",qe,.4,2,3.75,4.95]];function Bu(n){let{st:t,people:e,spot:i,to:s,me:r,T:a}=n,o=d=>1+(1.5+1)*Math.pow(d-1,3)+1.5*Math.pow(d-1,2),l=(d,g=.1)=>{i.bub=d,i.bubX=g,i.bs=0,s(i,"bs",1,.3,o),d.talk=1},c=()=>{s(i,"bs",0,.18);for(let d in e)e[d].talk=0},f=d=>Object.values(e).filter(g=>g.room===d&&g!==r),x={desklady:["listening",0,.32],asker:["nervous",.15,.1],patient:["worried",-.1,.36],nright:["worried",-.9,-.02],unsure:["nervous",.1,.16],d2:["listening",.2,.12],d3:["listening",.1,.12],d4:["listening",0,.08],psych:["listening",-.2,.16],clerk:["listening",-.1,.3],doc1:["listening",.4,.06],doc2:["listening",-.2,.12],doc3:["listening",-.35,.06],homegirl:["worried",.55,.05]},h={riding:!1,rest(d,g){for(let M of f(d)){M.relax();let[u,m,A]=x[M.id];M.feel(u),M.lookAt=null,M.t.hy=m,M.t.hp=A,M.id==="psych"&&(Math.abs(M.p.x-M.home[0])>.05||M.path)&&(g?(M.p.set(...M.home),M.yaw=M.home.ry):M.walk([[M.p.x,M.p.y,M.p.z],M.home],1.1))}if(d==="discussion"&&(g?t.plan=0:s(t,"plan",0,.3)),d==="desk"&&(i.cert=0),d==="notice"&&(i.slip=0),d==="online")for(let M=0;M<4;M++)i["t"+M]=0;i.bub&&(i.bs=0)},greet(d){for(let g of f(d))["desklady","nright","clerk","doc2","psych"].includes(g.id)&&(g.lookAt=r)},inAuto(){h.riding=!0,r.c.sit=r.t.sit=1,r.yaw=Math.PI/2,r.lookAt=null,r.feel("nervous"),r.p.set(i.ax-.33,ke+.12,2.78),r.path=null},*arrive(d){h.riding=!0;let g=()=>(r.p.set(i.ax-.33,ke+.12,2.78),!h.riding);n.run((function*(){for(;h.riding;)g(),yield .001})(),"open"),yield .45,t.mode="gate",t.soft=2.6,s(i,"ax",-.95,1.75,M=>1-Math.pow(1-M,2.6)),s(i,"lean",-.02,.4),yield 1.35,s(i,"lean",.05,.25),yield .3,s(i,"lean",0,.3,o),yield .25,r.lookAt=()=>n.hv??(n.hv={x:-2,y:1.6,z:1.6}),s(t,"open",1,1.05,M=>M*M*(3-2*M));for(let M=0;M<7;M++)s(t.lamp,M,1,.3,void 0,.5+M*.16);yield .7,h.riding=!1,r.t.sit=0,r.zone="s",r.walk([[r.p.x,ke+.12,2.78],[-1.3,ke,2.45],[-1.75,ke,2.55],[We+.1,ke,2.62],[We,ke,2.52],[We,ii,2.2],[We,ii,2],[We,.006,1.6],[We+.1,.006,1.3],[-1.6,.006,1.2]],1.75),yield 1.35,t.dark=0,r.lookAt=e.desklady,s(i,"ax",9,3.6,M=>M*M*M,.2),yield()=>r.p.z<1.75,e.desklady.lookAt=r,i.door=1,e.desklady.feel("relieved"),yield .25,e.desklady.wave(),r.feel("relieved"),t.soft=2.4,t.mode="whole",yield()=>!r.path,r.zone="g",r.spot=null,r.wave(1,1),yield .75,r.wave(0,1),e.desklady.wave(0),yield .1,r.yawTo=-.25,r.lookAt="cam",yield .9,t.soft=0,t.auto=!1,d?.()},*play(d){yield*{*reception(){let g=e.desklady;g.lookAt=r,r.lookAt=g,r.feel("nervous"),yield .35,g.feel("relieved"),g.wave(),yield 1.05,g.wave(0),l(g,.12),yield 1.1,c(),r.feel("relieved"),r.nod(a()),yield .5,r.wave(1,-1),yield .8,r.wave(0,-1),yield .2,r.lookAt="cam",r.t.twist=.25},*consulting(){let g=e.asker,M=e.patient;for(let u of[-1,1])r.hand(u,[u*.09,.6,.27]);r.feel("nervous"),g.lookAt=r,yield .5,g.lookAt=M,r.lookAt=M,g.feel("listening"),l(g,-.12),yield .9,c(),M.lookAt=g,yield .35,M.feel("listening"),l(M,.1),M.hand(1,[.2,.62,.3],{pole:[1,-.4,-.3]}),r.feel("listening"),r.t.lean=.1,yield .5,g.writes=1,yield .9,M.lookAt=r,M.hand(-1,[-.2,.6,.3],{pole:[-1,-.4,-.3]}),r.nod(a()),yield 1,c(),M.hand(1),M.hand(-1),g.writes=0,yield .3,g.nod(a()),M.feel("listening"),r.t.lean=.04},*discussion(){let g=e.psych,M=[e.unsure,e.d2,e.d3,e.d4];for(let m of[-1,1])r.hand(m,[m*.1,.63,.27]);r.feel("nervous"),g.lookAt=r;for(let m of M)m.lookAt=r;l(r,-.12),yield .95,c(),g.nod(a()),yield .4,g.lookAt=()=>n.sh??(n.sh={x:n.SX+.2,y:n.SY,z:n.SZ}),g.walk([[g.p.x,g.p.y,g.p.z],[-.86,g.p.y,-.45]],1.15);for(let m of M)m.lookAt=g;r.lookAt=g,yield()=>!g.path,g.yawTo=-1.5;let u=()=>{let m=t.plan;return m<.42?m/.42*.4:m<.52?.4-(m-.42)*3.6:(m-.52)/.48*.34};g.hand(1,null,{world:m=>m.set(n.SX+u()+.1,n.SY+(t.plan>.47?.075:0)-.07+Math.sin(a()*16)*.006,n.SZ+.13),dir:[.35,.55,1],pole:[.3,-.9,-.2]}),yield .45,s(t,"plan",1,1.7,m=>m),yield .95,e.unsure.feel("ah"),r.feel("ah"),yield .85,g.hand(1),g.lookAt=r,g.walk([[g.p.x,g.p.y,g.p.z],[-1.1,g.p.y,-.34]],.8),g.feel("relieved"),yield .5,r.feel("relieved"),r.nod(a()),e.unsure.feel("relieved"),e.d3.feel("relieved"),g.yawTo=.3,yield .3,g.nod(a());for(let m of M)m.lookAt=r;yield .5},*notice(){let g=e.nright;r.lookAt=()=>n.bd??(n.bd={x:2.4,y:1.3,z:-1.05}),r.feel("worried"),g.lookAt=r,yield .55,g.hand(-1,[-.36,.98,.12],{dir:[-.75,.35,.2],pole:[-1,-.6,0]}),g.feel("listening"),l(g,-.06),yield .9,c(),r.hand(1,[.12,.98,.34],{dir:[0,.4,1]}),yield .4,s(i,"slip",1,.6),yield .25,g.hand(-1),r.hand(1,[.09,.78,.26],{dir:[-.2,.6,.6]}),r.yawTo=.55,r.lookAt=()=>{let M=r.arm[1].h.matrixWorld.elements;return n.sl=Object.assign(n.sl||{},{x:M[12],y:M[13],z:M[14]})},yield .8,r.feel("relieved"),g.feel("relieved"),yield .5,r.lookAt="cam",r.nod(a())},*desk(){let g=e.clerk;g.lookAt=r,r.lookAt=g,r.feel("nervous"),yield .35,g.lookAt=null,g.t.hy=.1,g.t.hp=.42,g.hand(1,[.14,.92,.26]),yield .3,g.hand(1,[.02,.7,.3]),yield .22,g.hand(1),yield .2,s(i,"cert",.999,.4),g.both(M=>g.hand(M,[M*.13,.8,.3],{dir:[-M*.25,.15,1]})),yield .4,g.lookAt=r,g.feel("relieved"),g.t.twist=-.5,yield .35,r.both(M=>r.hand(M,[M*.13,.76,.27],{dir:[-M*.25,.2,1]})),yield .3,i.cert=1,s(i,"cert",2,.45),yield .4,g.t.twist=0,g.both(M=>g.hand(M)),r.feel("relieved"),r.lookAt=()=>{let M=r.arm[1].h.matrixWorld.elements;return n.sl=Object.assign(n.sl||{},{x:M[12],y:M[13],z:M[14]})},yield .6,r.yawTo=.25,r.both(M=>r.hand(M,[M*.13,.7,.27],{dir:[-M*.2,.25,1]})),r.lookAt="cam",yield .4,g.nod(a())},*doctors(){let[g,M,u]=[e.doc1,e.doc2,e.doc3];r.lookAt=M,yield .15,r.namaste(),r.t.lean=.16,r.feel("nervous"),yield .35;for(let m of[g,M,u])m.lookAt=r,yield .16;M.namaste();for(let m of[M,g,u])m.feel("relieved"),yield .18;yield .35,r.t.lean=0,g.nod(a()),yield .2,u.nod(a()),l(M,.1),yield 1,c(),r.namaste(0),M.namaste(0),r.feel("relieved"),r.yawTo=.95,yield .5,r.lookAt="cam"},*online(){let g=e.homegirl,M=()=>n.sc??(n.sc={x:3.7,y:.2,z:3.95});g.lookAt=M,r.lookAt=M,yield .35;for(let u=0;u<4;u++)s(i,"t"+u,1,.34,o),yield .26,u===1&&g.feel("listening");g.feel("relieved"),g.wave(1,-1),yield 1.1,g.wave(0,-1),l(g,-.14),yield 1,c(),r.feel("relieved"),yield .3,g.lookAt=r,r.lookAt=g,r.wave(1,1),yield .8,r.wave(0,1),g.lookAt=M,yield .3,r.lookAt="cam"}}[d]()}};return h}var Ko=1.3,wg=33*Math.PI/180,Vr=Math.tan(wg/2),Tg=`
float st(float a,float w){float f=fwidth(a);return smoothstep(w+f,w-f,abs(fract(a)-.5));}
vec3 pat(vec3 c,vec3 d,vec4 t){float p=t.z;vec2 q=t.xy;if(p<.5)return c;
 if(p>9.5&&p<18.){p-=10.;if(abs(q.y)<.55)return mix(d,c,st(abs(q.y)*3.6,.12));}
 float fade=1.-smoothstep(.35,1.1,max(fwidth(q.x),fwidth(q.y)));
 if(p<1.5){float a=st(q.x,.14),b=st(q.y,.14);return mix(c,d,(a*.6+b*.6-.2*a*b)*fade+.35*(1.-fade));}
 if(p<2.5)return mix(c,d,mix(.35,st(q.x,.2),fade));
 if(p<3.5){vec2 r=q;r.x+=.5*mod(floor(r.y),2.);r=fract(r)-.5;float l=length(r),f=fwidth(l);return mix(c,d,smoothstep(.2+f,.2-f,l)*fade+.12*(1.-fade));}
 if(p<4.5){vec2 r=q;r.x+=.5*mod(floor(r.y),2.);r=fract(r)-.5;float a=atan(r.x,r.y),l=length(r),k=.27+.09*cos(a*4.),f=fwidth(l);float v=smoothstep(k+f,k-f,l)*(1.-smoothstep(.1+f,.1-f,l));return mix(c,d,v*fade+.2*(1.-fade));}
 if(p<5.5){vec2 r=fract(q)-.5;float g=max(st(q.x+.5,.03),st(q.y+.5,.03)),l=abs(r.x)+abs(r.y),f=fwidth(l),m=smoothstep(.36+f,.36-f,l)*(1.-smoothstep(.2+f,.2-f,l))+smoothstep(.1+f,.1-f,l);vec3 o=mix(c,d,(m*.62)*fade+.16*(1.-fade));return mix(o,c*.82,g*.6*fade);}
 if(p<6.5){float r=floor(q.y*2.6);float g=st(q.y*2.6+.5,.035),h=st(q.x*.8+r*.37,.012);float n=fract(sin(r*12.99+floor(q.x*.8+r*.37+.5)*7.1)*43.7);return mix(c,d,clamp(n*.55+(g+h)*.8,0.,1.));}
 if(p<8.5){float s=.5+.5*sin(q.x*150.);float b=smoothstep(.12,.0,abs(q.y-.42));return mix(c,d,b*(.55+.45*s)*.42);}
 if(p>22.5)return c;if(p>21.5)return mix(c,d,smoothstep(.05,.95,q.y));
 return c;}`;async function Wy(n,{onPick:t,onSlow:e,onLost:i,onTouch:s,onFirst:r,calm:a=!1,batch:o="Batch 3",light:l=!1,dpr:c=Math.min(devicePixelRatio||1,2),shadow:f=1536,keep:x=!1}={}){let h=new Vo({canvas:n,antialias:!0,alpha:!0,preserveDrawingBuffer:x,powerPreference:"high-performance"});h.setPixelRatio(c),h.shadowMap.enabled=!0,h.shadowMap.type=rs,h.shadowMap.autoUpdate=!1;let d=new pr,g=new ss;d.add(new Tr("#fff7ea","#b9a9cf",1.8));let M=new Ar("#ffe6c0",2.6);M.position.set(-6.5,9.2,10.5),M.target.position.set(.4,1.2,1.2),d.add(M,M.target),M.castShadow=!0,M.shadow.mapSize.set(f,f),Object.assign(M.shadow.camera,{left:-6.2,right:6.4,top:6,bottom:-5.8,near:3,far:26}),M.shadow.bias=-8e-4,M.shadow.normalBias=.022,M.shadow.radius=3.4;let u={value:new Float32Array(8).fill(1)},m={value:[]},A={value:[]},P={value:9},S={value:-1};for(let R of In){let[D,F]=$s(R);m.value.push(new Y(...D)),A.value.push(new Y(...F))}let w="float dith=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));",E="((w<-1.5||(w>5.5&&w<6.5))&&z>uCut-dith*.5)",C=new Os({vertexColors:!0});C.onBeforeCompile=R=>{Object.assign(R.uniforms,{uLit:u,uLo:m,uHi:A,uCut:P,uMine:S}),R.vertexShader=R.vertexShader.replace("#include <common>",`#include <common>
attribute vec4 aT;attribute vec3 aD;varying vec4 vT;varying vec3 vD,vW,vNw;`).replace("#include <project_vertex>",`#include <project_vertex>
vT=aT;vD=aD;vW=(modelMatrix*vec4(transformed,1.)).xyz;vNw=normalize(mat3(modelMatrix)*objectNormal);`),R.fragmentShader=R.fragmentShader.replace("#include <common>",`#include <common>
varying vec4 vT;varying vec3 vD,vW,vNw;uniform float uLit[8];uniform vec3 uLo[7],uHi[7];uniform float uCut,uMine;`+Tg).replace("#include <color_fragment>",`${w}float w=vT.w,z=vW.z;if(${E}||((w<-2.5||w>6.5)&&(vW.x<-3.38||vW.x>4.44)))discard;diffuseColor.rgb=pat(vColor.rgb,vD,vT);if(vT.z>8.5&&vT.z<9.5){if(length(vT.xy-.5)>.5)discard;}`).replace("#include <opaque_fragment>",`if(w>6.5)w=uMine;if(w>-.5){int R=int(w+.5);vec3 a=vW-uLo[R],b=uHi[R]-vW;float L=uLit[R];
   float ao=1.;if(R<6){ao*=1.-.30*exp(-max(a.x,0.)*4.5);ao*=1.-.30*exp(-max(b.x,0.)*4.5);ao*=1.-.26*exp(-max(b.y,0.)*3.2);}ao*=1.-.20*exp(-max(a.z,0.)*3.4);ao*=1.-.26*exp(-max(a.y,0.)*5.);
   vec3 lp=vec3((uLo[R].x+uHi[R].x)*.5,uHi[R].y-.38,mix(uLo[R].z,uHi[R].z,.62));vec3 d=lp-vW;float q=dot(d,d);float wd=(.42+.58*max(dot(normalize(vNw),d/sqrt(q)),0.))/(1.+q*.46);
   vec3 day=outgoingLight*(R<6?.92:1.)+diffuseColor.rgb*vec3(1.,.82,.60)*wd*(R<6?1.05:.42);day*=mix(1.,ao,.95);vec3 dark=diffuseColor.rgb*vec3(.12,.15,.36)*(.55+.45*ao);if(R==6)dark=outgoingLight*vec3(.42,.44,.72);
   outgoingLight=mix(dark,day,clamp(L,0.,1.))*(1.+max(L-1.,0.));if(vT.z>21.5&&vT.z<22.5)outgoingLight=mix(dark*1.6,diffuseColor.rgb*.96,clamp(L,0.,1.));if(vT.z>20.5&&vT.z<21.5)outgoingLight=mix(vec3(.25,.31,.12),vec3(.60,.88,.075)*1.08,clamp(L*1.4,0.,1.));}
   if(vT.z>22.5)outgoingLight=diffuseColor.rgb;
   #include <opaque_fragment>`)};let y=`#include <common>
#include <skinning_pars_vertex>
`,T=`vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
`,L=()=>new un({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,uniforms:{uCut:P},vertexShader:y+"attribute vec4 aT;attribute vec3 color;varying vec2 u;varying float a,z,w,x;void main(){"+T+"z=transformed.z;x=transformed.x;w=aT.w;u=aT.xy-.5;a=color.r;gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}",fragmentShader:`varying vec2 u;varying float a,z,w,x;uniform float uCut;void main(){${w}if(${E}||(w<-2.5&&(x<-3.38||x>4.44)))discard;float d=length(u)*2.;gl_FragColor=vec4(.10,.05,.14,a*pow(1.-smoothstep(0.,1.,d),1.35));}`}),O={value:new ye(1,1,1,0)},U=new un({side:dn,uniforms:{uP:O,uLit:u,uCut:P,uMine:S},vertexShader:y+"attribute vec4 aT;uniform vec4 uP;uniform float uLit[8],uMine;varying float l,z,w,x;void main(){"+T+"z=transformed.z;x=transformed.x;w=aT.w;vec4 p=projectionMatrix*modelViewMatrix*vec4(transformed,1.);vec2 n=(projectionMatrix*modelViewMatrix*vec4(objectNormal,0.)).xy*uP.xy;float k=length(n);p.xy+=k>1e-6?n/k*uP.z*clamp(uP.w/p.w,.45,2.2)/uP.xy*p.w:vec2(0.);p.z+=.0004*p.w;float r=w>6.5?uMine:w;l=r>-.5?uLit[int(r+.5)]:1.;gl_Position=p;}",fragmentShader:`varying float l,z,w,x;uniform float uCut;void main(){${w}if(${E}||((w<-2.5||w>6.5)&&(x<-3.38||x>4.44)))discard;gl_FragColor=linearToOutputTexel(vec4(mix(vec3(.004,.006,.03),vec3(.022,.014,.016),clamp(l,0.,1.)),1.));}`}),_=(R,D=d,F=!0)=>{let $=R.build(),ct=new Ke($.g,C);return ct.castShadow=ct.receiveShadow=!0,D.add(ct),F&&$.o&&D.add(new Ke($.o,U)),p.made+=$.tris,ct},p={made:0,open:0,room:null,raf:0,now:0,last:0,vis:!0,frames:0,auto:!1,slow:16,step:0,dark:0,idle:0,sleep:!1,spin:0,spinTo:0,mode:"whole",plan:0,planTo:0,times:[]},N=performance.now(),z=async()=>{performance.now()-N>9&&(await new Promise(R=>{let D=new MessageChannel;D.port1.onmessage=()=>{D.port1.close(),R()},D.port2.postMessage(0)}),N=performance.now())},B=new xi,J=Pu(B),Z;for(;!(Z=J.next()).done;)await z();let{all:tt,parts:Q,fans:ut}=Z.value;{B.room=-1,B.line=!1,B.in([.6,-1.02,1.9],()=>B.quad(12.4,8.6,[.62,0,0],0,0,0,{rx:-Math.PI/2,pat:20}));let R=[];for(let ct=0;ct<B.i.length;ct+=3)B.t[B.i[ct]*4+2]===20&&R.push(B.i[ct],B.i[ct+1],B.i[ct+2]);B.i=B.i.filter(ct=>B.t[ct*4+2]!==20);let D=_(B),F=new ln;for(let ct of["position","normal","color","aT"])F.setAttribute(ct,D.geometry.attributes[ct]);F.setIndex(R);let $=new Ke(F,L());$.renderOrder=1,d.add($)}let ft=new xi,Ht=new xi,Ft=[],Tt={},et={},at=new ze,Mt=4,Nt=256;for(let R of tt){await z();let D=Object.keys(Tt).length,F=Tt[R.id]=new Zo(R,D),$=Ft.length;ft.room=R.id==="me"?7:R.q,Iu(ft,R.o,$),Ft.push(...F.bones);let ct=Ht.p.length/3;Ht.room=ft.room,Ht.skin=$+2,Ht.in(F.J.head,()=>Ru(Ht,0,0,1/Mt));let wt=D%Mt,Pt=D/Mt|0;for(let Ut=ct*4;Ut<Ht.t.length;Ut+=4)Ht.t[Ut]+=wt/Mt,Ht.t[Ut+1]+=1-(Pt+1)/Mt;F.cell=[wt,Pt]}Q.use(ft);let gt=(R,D,F,$)=>{let ct=et[R]=new ze;return ft.room=D,ft.line=!0,ft.skin=Ft.length,F($),Ft.push(ct),ct.updateMatrixWorld(),ct};gt("auto",-3,Q.auto),gt("dog",-2,Q.dog),gt("cat",6,Q.cat),gt("doorL",-2,Q.door,1),gt("doorR",-2,Q.door,-1),ut.forEach(([R,D,F],$)=>gt("fan"+$,R,Q.fan)),gt("cert",4,Q.cert),gt("pen",3,Q.pen),gt("note",1,Q.pen),gt("slip",2,Q.slip),gt("bubble",-1,Q.bubble);for(let R=0;R<4;R++)gt("tile"+R,6,Q.tile,R);gt("ring",-1,Q.ring);let te={me:Ft.length,psych:Ft.length+1};Ft.push(Tt.me.root,Tt.psych.root);let Xe=new yr(Ft),re=new di(new Y,99),le=(R,D,F={})=>{let $=new xr(R,D);{let ct=R.attributes.skinIndex?.array;(!ct||ct.some(wt=>wt>=Ft.length))&&console.warn("bone out of range",ct&&Math.max(...ct.slice(0,9999)),Ft.length)}return $.bindMode="detached",$.bind(Xe,new Qt),$.frustumCulled=!1,$.boundingSphere=R.boundingSphere=re,Object.assign($,F),d.add($),$};ft.skin=null;{let R=ft.build();p.made+=R.tris;let D=le(R.g,C);D.castShadow=D.receiveShadow=!0;let F=le(R.o,U);p.ink=F}for(let R in Tt)d.add(Tt[R].root);for(let R in et)d.add(et[R]);{let R=new xi;R.line=!1,R.room=-3;for(let[D,F,$,ct]of[[te.me,.27,.22,.014],[te.psych,.27,.22,.014],[Ft.indexOf(et.auto),.42,.82,.006]])R.skin=D,R.in([0,ct,0],()=>R.quad(F*2,$*2,[.62,0,0],0,0,0,{rx:-Math.PI/2,pat:20}));le(R.build().g,L(),{renderOrder:1})}let fe=document.createElement("canvas");fe.width=fe.height=Mt*Nt;let Jt=new on(fe);Jt.colorSpace=tn,Jt.minFilter=Qn,Jt.anisotropy=4,Jt.needsUpdate=!0,h.initTexture(Jt);let Me=document.createElement("canvas");Me.width=Me.height=Nt;let Ze=Me.getContext("2d",{willReadFrequently:!1}),sn=new on(Me);sn.colorSpace=tn;let Re=new ce;{let R=Ht.build().g;le(R,new un({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{map:{value:Jt},uLit:u,uMine:S,uCut:P},vertexShader:y+"attribute vec4 aT;uniform float uLit[8],uMine;varying vec2 u;varying float l,z,w,x;void main(){"+T+"u=aT.xy;x=transformed.x;w=aT.w;z=transformed.z;float r=w>6.5?uMine:w;l=r>-.5?clamp(uLit[int(r+.5)],0.,1.):1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}",fragmentShader:`uniform sampler2D map;uniform float uCut;varying vec2 u;varying float l,z,w,x;void main(){${w}if(${E}||(w>6.5&&x<-3.38))discard;vec4 c=texture2D(map,u);gl_FragColor=linearToOutputTexel(vec4(c.rgb*(.18+.82*l),c.a*clamp(l*1.6,0.,1.)));}`}),{renderOrder:2})}let Fe=(_n.discussion[0]+_n.discussion[2])/2+.42-.27,W=kt+1.2-.03,je=ve+.05+.034,de=(R,D)=>{let F=new xi;return F.line=!1,F.room=3,F.quad(R,.026,D,R/2,0,0),_(F,new ci,!1)},I=de(.36,"#98a1bb"),v=de(.4,"#1f35e0"),q=de(.34,"#1f35e0");for(let[R,D,F]of[[I,0,0],[v,0,.003],[q,.075,.003]])R.position.set(Fe-(R===v?.02:0),W+D,je+F),R.castShadow=!1,d.add(R);let j=7.5,it=.53,ht=2*kt-.02,pt=64,st=(()=>{let R=document.createElement("canvas");R.width=1600,R.height=880;let D=R.getContext("2d"),F=1600/j,$=zt=>(zt-it+j/2)*F,ct=zt=>880-zt*880/ht;D.fillStyle="#fffaf0",D.fillRect(0,0,1600,880);let wt=(zt,Wt,_e,Le,Oe,Xr=8)=>{D.fillStyle=Oe,D.beginPath(),D.roundRect($(zt),ct(Wt+Le),_e*F,Le*880/ht,Xr),D.fill()};wt(-3.3,0,7.8,.5,"#e98d64",0),wt(-3.3,.5,7.8,.035,"#ffffff",0),wt(-3.3,kt-.12,7.8,.09,"#1f35e0",0);let Pt=(zt,Wt,_e,Le)=>{wt(zt-.07,Wt-.07,_e+.14,Le+.14,"#1f35e0",12),wt(zt,Wt,_e,Le,"#a9c0ff",6),wt(zt,Wt+Le*.52,_e,Le*.48,"#c4d5ff",6),D.fillStyle="rgba(255,255,255,.55)",D.beginPath(),D.moveTo($(zt+_e*.12),ct(Wt)),D.lineTo($(zt+_e*.38),ct(Wt)),D.lineTo($(zt+_e*.72),ct(Wt+Le)),D.lineTo($(zt+_e*.46),ct(Wt+Le)),D.fill(),wt(zt+_e/2-.022,Wt,.044,Le,"#1f35e0",0),wt(zt,Wt+Le*.52,_e,.04,"#1f35e0",0),wt(zt-.13,Wt-.15,_e+.26,.07,"#f1dfc3",4);for(let Oe=0;Oe<3;Oe++)D.fillStyle=["#2f8a55","#57a869","#2f8a55"][Oe],D.beginPath(),D.ellipse($(zt+_e*(.2+Oe*.3)),ct(Wt-.03),_e*.15*F,.09*880/ht,0,0,7),D.fill();for(let Oe=0;Oe<4;Oe++)D.fillStyle=Oe%2?"#ee7f5e":"#ffd9e0",D.beginPath(),D.arc($(zt+_e*(.16+Oe*.23)),ct(Wt+0+Oe%2*.03),7,0,7),D.fill()};Pt(-2.75,2.72,.95,.92),Pt(-1.55,2.72,.95,.92),Pt(.05,2.72,.7,.92),Pt(1.3,2.72,.95,.92),Pt(2.95,2.72,.85,.92),Pt(-.55,.78,1.05,.86),Pt(1.25,.78,1,.86),Pt(2.95,.78,.85,.86),wt(-3.03,0,.96,1.6,"#10207a",10),wt(-3.15,1.68,1.28,.13,"#e98d64",6);for(let zt=0;zt<4;zt++)wt(-3.15+zt*.32,1.68,.16,.13,"#ffe2b8",0);let Ut=D.getImageData(0,0,1600,880),Gt=Ut.data,oe=880/(ht/.105);for(let zt=0;zt<880;zt++){let Wt=zt%oe/oe,_e=Wt<.1?.8:Wt<.2?1.05:1-.07*Wt;for(let Le=0;Le<6400;Le+=4){let Oe=zt*6400+Le;Gt[Oe]*=_e,Gt[Oe+1]*=_e,Gt[Oe+2]*=_e}}D.putImageData(Ut,0,0);let Zt=new is(R);Zt.colorSpace=tn,Zt.anisotropy=8;let jt=new Float32Array((pt+1)*6),Ee=new Float32Array((pt+1)*6),fn=new Float32Array((pt+1)*4),cn=[];for(let zt=0;zt<=pt;zt++)if(fn.set([0,zt/pt,1,zt/pt],zt*4),zt<pt){let Wt=zt*2;cn.push(Wt,Wt+1,Wt+2,Wt+1,Wt+3,Wt+2)}let Tn=new ln;Tn.setAttribute("position",new Be(jt,3)),Tn.setAttribute("normal",new Be(Ee,3)),Tn.setAttribute("uv",new Be(fn,2)),Tn.setIndex(cn);let ie=new Ke(Tn,new Os({map:Zt,side:2}));ie.castShadow=!0,ie.receiveShadow=!0,ie.frustumCulled=!1,d.add(ie);let Ve=Ne+.06,Je=.16;return ie.userData.at=zt=>{for(let Wt=0;Wt<=pt;Wt++){let _e=Wt/pt*ht+zt*(ht+.02),Le=Ve,Oe=0,Xr=1;if(_e>ht){let $i=Math.min((_e-ht)/Je,Math.PI*1.3+(_e-ht)*.01);_e=ht+Math.sin($i)*Je*.62,Le=Ve-(1-Math.cos($i))*Je*.6,Oe=Math.sin($i),Xr=Math.cos($i)}for(let $i of[0,1]){let ms=Wt*6+$i*3;jt[ms]=it+($i-.5)*j,jt[ms+1]=_e+.01,jt[ms+2]=Le,Ee[ms]=0,Ee[ms+1]=Oe,Ee[ms+2]=Xr}}Tn.attributes.position.needsUpdate=Tn.attributes.normal.needsUpdate=!0,ie.visible=zt<.997},ie.userData.at(0),ie})();{let R=new xi;R.box(7.7,.34,.46,"#fffdf8",.53,2*kt+.05,Ne+.1,{r:.1,k:2});for(let D of[-3.24,4.3])R.box(.09,2*kt-.06,.1,"#1f35e0",D,kt-.03,Ne+.08,{r:.025});_(R)}{let R=new xi;R.box(2.5,.62,.12,"#1f35e0",0,0,0,{r:.06,k:2});for(let oe of[-.8,.8])R.box(.05,.4,.05,"#10131f",oe,-.42,-.03,{r:.012});let D=new ci;D.position.set(-1.55,2*kt+.66,Ne+.05),_(R,D),d.add(D);let F=document.createElement("canvas");F.width=768,F.height=192;let $=F.getContext("2d"),ct=new is(F);ct.colorSpace=tn,ct.anisotropy=8;let wt=()=>{$.clearRect(0,0,768,192),$.fillStyle="#fffdf8",$.textAlign="center",$.textBaseline="alphabetic",$.font="800 176px Bricolage,Archivo,Arial";let oe=$.measureText("VIBHA").width;$.setTransform(Math.min(1.25,690/oe),0,0,1,384,0),$.fillText("VIBHA",0,154),$.setTransform(1,0,0,1,0,0),ct.needsUpdate=!0};wt(),document.fonts?.load("800 90px Bricolage").then(()=>{wt(),X()}).catch(()=>{});let Pt=new ln,Ut=1.17,Gt=.292;Pt.setAttribute("position",new Be(new Float32Array([-Ut,-Gt,.064,Ut,-Gt,.064,Ut,Gt,.064,-Ut,Gt,.064]),3)),Pt.setAttribute("uv",new Be(new Float32Array([0,0,1,0,1,1,0,1]),2)),Pt.setIndex([0,1,2,0,2,3]),D.add(new Ke(Pt,new ki({map:ct,transparent:!0})))}let ot;{let R=document.createElement("canvas");R.width=1030,R.height=750;let D=R.getContext("2d"),F=new is(R);F.colorSpace=tn,F.anisotropy=8,F.minFilter=Qn;let $=()=>{D.clearRect(0,0,1030,750),D.textAlign="center";let oe=(Ee,fn,cn,Tn,ie="#10131f")=>{D.fillStyle=ie,D.font=`800 ${Tn}px Bricolage,Archivo,Arial`;let Ve=D.measureText(Ee).width;Ve>480&&(D.font=`800 ${Tn*480/Ve|0}px Bricolage,Archivo,Arial`),D.fillText(Ee,fn,cn)},Zt=(Ee,fn)=>[(Ee+.515)*1e3,(.375-fn)*1e3],jt=Zt(.02,.17);oe(o,jt[0],jt[1]+10,128,"#1f35e0"),oe("opens soon",jt[0],jt[1]+104,72),jt=Zt(.02,-.2),oe("Your",jt[0],jt[1]-6,84),oe("exact fee",jt[0],jt[1]+80,96),F.needsUpdate=!0};$(),document.fonts?.load("800 90px Bricolage").then(()=>{$(),X()}).catch(()=>{});let ct=new ln,wt=.515,Pt=.375,Ut=(_n.notice[0]+_n.notice[2])/2+.13,Gt=ve+.04+.043;ct.setAttribute("position",new Be(new Float32Array([Ut-wt,1.24-Pt,Gt,Ut+wt,1.24-Pt,Gt,Ut+wt,1.24+Pt,Gt,Ut-wt,1.24+Pt,Gt]),3)),ct.setAttribute("uv",new Be(new Float32Array([0,0,1,0,1,1,0,1]),2)),ct.setIndex([0,1,2,0,2,3]),ot=new ki({map:F,transparent:!0}),d.add(new Ke(ct,ot))}let vt=["x","y","z","yaw","pitch","d","cut"],At={x:0,y:0,z:0,yaw:0,pitch:0,d:20,cut:9},_t={x:0,y:0,z:0,yaw:0,pitch:0,d:0,cut:0,sx:0,sy:0,sw:0,sh:0},mt={sx:0,sy:0,sw:1,sh:1},Ot=R=>{let D=[];if(R){let[F,$]=$s(R),ct=R==="online";for(let wt of ct?[F[0]-.15,$[0]]:[F[0]+.02,$[0]-.02])for(let Pt of ct?[F[1]-.08,$[1]-.12]:[F[1]+.02,$[1]-.02])for(let Ut of ct?[F[2],F[2]+1.25]:[-.3])D.push([wt,Pt,Ut]);ct||D.push([(F[0]+$[0])/2,F[1]-.02,1])}else{for(let F of[-3.42,4.46])for(let $ of[-1.45,3.4])D.push([F,-.62,$]);for(let F of[-.4,4.4])D.push([F,-1,5.1]);D.push([4.2,.4,4.8]);for(let F of[-3.3,4.4])for(let $ of[-1.2,1.8])D.push([F,2*kt+.24,$]);D.push([-2.8,2*kt+1.06,1.65],[-.3,2*kt+1.06,1.65],[3.6,2*kt+.95,-.2])}return D};function Vt(R){let D=R?{online:.04,discussion:.03,doctors:.2,reception:.02,notice:.02}[R]??-.12:-.24,F=R?R==="online"?.27:R==="discussion"?.17:.13:.235,$=Ot(R).map(oe=>new Y(...oe)),ct=new Y(Math.sin(D)*Math.cos(F),Math.sin(F),Math.cos(D)*Math.cos(F)),wt=new Y(Math.cos(D),0,-Math.sin(D)),Pt=ct.clone().cross(wt),Ut=new Y,Gt=12;$.forEach(oe=>Ut.add(oe)),Ut.divideScalar($.length);for(let oe=0;oe<24;oe++){let Zt=[9,-9,9,-9];for(let jt of $){let Ee=jt.clone().sub(Ut),fn=Math.max(.5,Gt-Ee.dot(ct)),cn=Ee.dot(wt)/fn/Vr/Ko,Tn=Ee.dot(Pt)/fn/Vr;Zt=[Math.min(Zt[0],cn),Math.max(Zt[1],cn),Math.min(Zt[2],Tn),Math.max(Zt[3],Tn)]}Ut.addScaledVector(wt,(Zt[0]+Zt[1])/2*Vr*Ko*Gt*.8).addScaledVector(Pt,(Zt[2]+Zt[3])/2*Vr*Gt*.8),Gt*=1+(Math.max(Zt[1]-Zt[0],Zt[3]-Zt[2])/2/(R?1:.985)-1)*.7}return{x:Ut.x,y:Ut.y,z:Ut.z,yaw:D,pitch:F,d:Gt,cut:R&&R!=="online"?1.5:9}}let qt={};for(let R of[null,...In])qt[R]=Vt(R);let k=1,dt=1,rt=()=>[0,0,1,1],yt=[0,0],bt=0,lt=0,Bt=new Qt,Et=new Y,pe={...qt.null};function me(){let R=Tt.me,D;if(p.mode==="whole")D=qt.null;else if(p.mode==="gate")D={x:-1.75,y:.42,z:2.2,yaw:-.36,pitch:.17,d:5.1,cut:9};else if(p.mode==="follow"){let F=R.p.z>1.9||R.p.y<-.1,$=xe(R.v/2.4),ct=R.p.x>3.2&&!F;D={x:xe(R.p.x+Math.sin(R.yaw)*.42*$,-2.4,3.6),y:R.p.y+.72,z:Math.max(R.p.z-.25,.2),yaw:-.2-Math.sin(R.yaw)*.16*$,pitch:F?.24:.155,d:(F?5.6:4.35)+$*.55+(ct?.5:0),cut:F||R.p.z>1.32&&R.p.x<-1.9?9:1.5}}else D=qt[p.mode];Object.assign(pe,D)}function bn(R,D){me();let F=rt(p.mode==="whole"?null:p.mode);["sx","sy","sw","sh"].forEach((Zt,jt)=>pe[Zt]=F[jt]);let $=!1,ct=p.soft||5.2,wt=(Zt,jt)=>{let Ee=pe[jt]-Zt[jt];if(D){Zt[jt]=pe[jt],_t[jt]=0;return}if(jt==="cut"&&Ee>0&&p.mode!=="whole"&&p.mode!=="gate"){Zt[jt]+=Ee*(1-Math.exp(-R*5)),Ee>.05&&($=!0);return}_t[jt]+=(Ee*ct*ct-2*ct*_t[jt])*R,Zt[jt]+=_t[jt]*R,Math.abs(Ee)>.003||Math.abs(_t[jt])>.004?$=!0:(Zt[jt]=pe[jt],_t[jt]=0)};vt.forEach(Zt=>wt(At,Zt));for(let Zt in mt)wt(mt,Zt);let Pt=p.spinTo-p.spin;p.spin+=D?Pt:Pt*(1-Math.exp(-R*9)),Math.abs(Pt)>.002&&($=!0);let Ut=1-Math.exp(-R*4),Gt=yt[0]-bt,oe=yt[1]-lt;return bt+=Gt*Ut,lt+=oe*Ut,Math.abs(Gt)+Math.abs(oe)>.01&&($=!0),$}function Sn(){P.value=At.cut;let R=At.yaw+p.spin+bt*.055,D=xe(At.pitch+lt*.03,.04,.6),F=Math.cos(D),$=At.d;g.position.set(At.x+Math.sin(R)*F*$,At.y+Math.sin(D)*$,At.z+Math.cos(R)*F*$),g.up.set(0,1,0),Bt.lookAt(g.position,Et.set(At.x,At.y,At.z),g.up),g.quaternion.setFromRotationMatrix(Bt);let ct=mt.sw*k,wt=mt.sh*dt,Pt=Math.min(ct/Ko,wt),Ut=2*Vr/Pt,Gt=(mt.sx+mt.sw/2)*k,oe=(mt.sy+mt.sh/2)*dt,Zt=.9,jt=$+16;g.projectionMatrix.makePerspective(-Gt*Ut*Zt,(k-Gt)*Ut*Zt,oe*Ut*Zt,-(dt-oe)*Ut*Zt,Zt,jt),g.projectionMatrixInverse.copy(g.projectionMatrix).invert(),g.updateMatrixWorld(!0);let Ee=h.getPixelRatio();O.value.set(k*Ee/2,dt*Ee/2,1.15*Ee*xe(Pt/560,.6,1.3),qt.null.d*.62)}let jo=()=>p.now,Ln=[],Li=(R,D)=>{let F={gen:R,wait:0,name:D};return Ln.push(F),F},Dn=R=>{for(let D=Ln.length;D--;)(!R||Ln[D].name===R)&&Ln.splice(D,1)},Vn=[],Qs=(R,D,F,$=.5,ct=Pt=>Pt*Pt*(3-2*Pt),wt=0)=>{Vn.push({o:R,k:D,v:F,t:p.now+wt,dur:$,e:ct,a:null})};function Gr(){let R=Ln.length>0;for(let D of[...Ln]){let F=0;for(;F++<20&&Ln.includes(D)&&!(typeof D.wait=="number"?p.now<D.wait:!D.wait());){let $=D.gen.next();if($.done){let ct=Ln.indexOf(D);ct>=0&&Ln.splice(ct,1);break}D.wait=typeof $.value=="function"?$.value:p.now+($.value||0)}}for(let D=Vn.length;D--;){let F=Vn[D];if(p.now<F.t){R=!0;continue}F.a??(F.a=F.o[F.k]);let $=F.dur?xe((p.now-F.t)/F.dur):1;F.o[F.k]=F.a+(F.v-F.a)*F.e($),$>=1&&Vn.splice(D,1),R=!0}return R}let yi={},Hr=new Ge,fs=new Ge,si=new Y,ri=new Y,Qo=new Y(1,1,1);for(let R in et){let D=et[R];yi[R]={s:1,at:null}}let yn=(R,D,F,$,ct=0,wt=0,Pt=1,Ut=0)=>{let Gt=et[R];return Gt.position.set(D,Pt<.02?-60:F,$),Gt.rotation.set(wt,ct,Ut,"YXZ"),Gt.scale.setScalar(Math.max(1e-4,Pt)),Gt},Ce={};function Wr(R){let D=Tt.me,F=Ce;yn("auto",F.ax,ke,2.78,Math.PI/2,F.lean,1.12).scale.y=1.36;let $=Math.hypot(D.p.x-We,D.p.z-(Ne+.12)),ct=$<.95&&D.p.y>-.3?1:F.door||0;F.dk=(F.dk||0)+(ct-(F.dk||0))*(1-Math.exp(-R*7));let wt=Math.abs(ct-F.dk)>.01;yn("doorL",We-.41,0,Ne+.12,F.dk*1.75),yn("doorR",We+.41,0,Ne+.12,-F.dk*1.75),yn("dog",.95,qe,4.55,.5,0,1+(a?0:Math.sin(p.now*1.3)*.012));let Pt=_n.online,Ut=(Pt[0]+Pt[2])/2;yn("cat",Ut-.59,qe+.345,Ri+.62,.4,0,1+(a?0:Math.sin(p.now*1.1+1)*.02)),ut.forEach(([ie,Ve,Je],zt)=>{let Wt=In[ie],[_e,Le,Oe]=_n[Wt];F["f"+zt]=(F["f"+zt]||0)+((p.room===Wt&&!a&&!p.sleep?3.4:0)-(F["f"+zt]||0))*(1-Math.exp(-R*1.6)),F["r"+zt]=(F["r"+zt]||0)+F["f"+zt]*R,yn("fan"+zt,(_e+Oe)/2+Ve,Le+1.86,Je,F["r"+zt])});let Gt=(ie,Ve,Je)=>{si.setFromMatrixPosition(ie.arm[1].h.matrixWorld),ri.setFromMatrixPosition(ie.arm[-1].h.matrixWorld),Ve.copy(si).add(ri).multiplyScalar(.5),Je.setFromAxisAngle(Et.set(0,1,0),ie.yaw)},oe=_n.desk,Zt=(oe[0]+oe[2])/2;{let ie=et.cert,Ve=F.cert||0;if(ie.scale.setScalar(1),Ve<1){let Je=He(0,1,Ve);if(ie.position.set(Zt+.1,kt+.715,.04),ie.quaternion.setFromEuler(ie.rotation.set(-Math.PI/2,0,.06,"YXZ")),Je>0){let zt=si.clone(),Wt=new Ge;Gt(Tt.clerk,zt,Wt),zt.y+=.05,ie.position.lerp(zt,Je),ie.quaternion.slerp(Wt,Je)}}else{let Je=new Y,zt=new Ge,Wt=new Y,_e=new Ge;Gt(Tt.clerk,Je,zt),Je.y+=.05,Gt(Tt.me,Wt,_e),Wt.y+=.05,Wt.x+=Math.sin(Tt.me.yaw)*.045,Wt.z+=Math.cos(Tt.me.yaw)*.045;let Le=He(1,2,Ve);ie.position.copy(Je).lerp(Wt,Le),ie.quaternion.copy(zt).slerp(_e,Le)}}let jt=(ie,Ve,Je,zt=.05)=>{let Wt=et[ie];Ve.arm[Je].h.matrixWorld.decompose(Wt.position,Wt.quaternion,Et),Wt.scale.setScalar(1)};jt("pen",Tt.psych,1),jt("note",Tt.asker,1);let Ee=_n.notice,fn=(Ee[0]+Ee[2])/2+.13+.02;{let ie=et.slip,Ve=He(0,1,F.slip||0);ie.position.set(fn+.12,1.04,ve+.095),ie.quaternion.identity(),Ve||(ie.position.y=-60),Ve>0&&(D.arm[1].h.matrixWorld.decompose(ri,fs,Et),fs.setFromAxisAngle(Et.set(0,1,0),D.yaw+.2),ri.y+=.06,ie.position.lerp(ri,Ve),ie.quaternion.slerp(fs,Ve))}F.bub?(F.bub.headWorld(si),yn("bubble",si.x+(F.bubX||.1),si.y+.34,si.z+.1,0,0,F.bs||0),et.bubble.quaternion.copy(g.quaternion)):yn("bubble",0,-3,0,0,0,0);for(let ie=0;ie<4;ie++){let Ve=F["t"+ie]||0,Je=[-.135,.135,-.135,.135][ie],zt=[.085,.085,-.085,-.085][ie],Wt=-.42,_e=.08,Le=Ut+.62+Math.cos(Wt)*Je+Math.sin(Wt)*(-.1+.02),Oe=Ri+.52-Math.sin(Wt)*Je+Math.cos(Wt)*(-.1+.02);yn("tile"+ie,Le,qe+.8+zt,Oe,Wt,0,Ve)}let cn=F.ring||0;yn("ring",F.rx||0,(F.ry||0)+.012,F.rz||0,0,0,cn>0?1.5-cn*.5:0),ot.opacity=xe(u.value[2]);let Tn=p.planTo-p.plan;return v.scale.x=Math.max(.001,xe(p.plan/.42)),q.scale.x=Math.max(.001,xe((p.plan-.52)/.48)),v.visible=p.plan>.01,q.visible=p.plan>.53,wt}function tl(R){let D=!1;for(let F=0;F<7;F++){let $=In[F],ct=p.dark?p.lamp?.[F]??0:p.mode==="whole"||p.mode==="follow"||p.mode==="gate"?1:p.mode===$?1.04:.72,wt=ct-u.value[F];u.value[F]+=wt*(1-Math.exp(-R*(p.dark?9:5))),Math.abs(wt)>.01&&(D=!0)}return D}let ai=2,tr=new Y;function ps(R,D){p.now+=R;let F=Gr(),$=!1;tr.copy(g.position);for(let Gt in Tt)Tt[Gt].update(R,p.now,tr,a)&&($=!0);let ct=Tt.me;S.value=er(ct.p),st.userData.at(p.open);let wt=bn(R,D),Pt=tl(R);d.updateMatrixWorld(!0);let Ut=Wr(R);for(let Gt in et)et[Gt].updateMatrixWorld(!0);return(F||$||Ut)&&(ai=Math.max(ai,1)),F||$||wt||Pt||Ut}let er=R=>{for(let D=0;D<7;D++){let[F,$]=$s(In[D]);if(R.x>F[0]&&R.x<$[0]&&R.z>F[2]-.1&&R.z<$[2]+.05&&R.y>F[1]-.2&&R.y<F[1]+1.4)return D}return-1};function b(R){for(let D in Tt){let F=Tt[D],[$,ct,wt,Pt]=F.look(p.now),Ut=$.map(Gt=>Gt*25|0).join()+"|"+(ct*8|0)+(wt*8|0)+(Pt>.5);F.key!==Ut&&(F.key=Ut,Au(Ze,$,F.o,[ct,wt],Pt),x||R?(fe.getContext("2d").clearRect(F.cell[0]*Nt,F.cell[1]*Nt,Nt,Nt),fe.getContext("2d").drawImage(Me,F.cell[0]*Nt,F.cell[1]*Nt),Jt.needsUpdate=!0):(sn.needsUpdate=!0,h.copyTextureToTexture(sn,Jt,null,Re.set(F.cell[0]*Nt,(Mt-1-F.cell[1])*Nt))))}}function H(){Sn(),b(),ai>0&&(p.step<2&&!l||x||p.frames%2===0)&&(h.shadowMap.needsUpdate=!0,ai--),h.render(d,g),p.frames++}function nt(R){p.times.push(R),p.times.length>240&&p.times.shift(),p.slow=p.slow*.94+R*.06,!(x||!e||p.frames<50||p.frames-(p.since||0)<45)&&p.slow>27&&(p.since=p.frames,p.slow=17,p.step++,p.step===1?(h.setPixelRatio(Math.max(1,h.getPixelRatio()*.72)),h.setSize(k,dt,!1)):p.step===2||(p.step===3?(h.setPixelRatio(Math.max(.8,h.getPixelRatio()*.8)),h.setSize(k,dt,!1),p.ink.visible=!1):e()))}function K(R){if(p.raf=0,!p.vis||p.dead)return;let D=p.last?R-p.last:16.7;if(p.quiet&&D<30){p.raf=requestAnimationFrame(K);return}p.last=R;let F=Math.min(.05,D/1e3),$=ps(F);if(H(),$&&!p.quiet&&D<400&&nt(D),$?p.idle=0:p.idle+=F,p.quiet=!$,!$&&(a||p.idle>28)){p.last=0,p.sleep=!0;return}p.raf=requestAnimationFrame(K)}let X=()=>{p.idle=0,p.quiet=!1,p.sleep&&(p.sleep=!1,p.last=0),!p.raf&&!x&&!p.dead&&(p.raf=requestAnimationFrame(K))},V=Tt.me;V.zone="s";let xt=Bu({st:p,people:Tt,prop:et,spot:Ce,run:Li,stop:Dn,to:Qs,T:jo,me:V,SX:Fe,SY:W,SZ:je,calm:a,Y1:kt,ZC:kn,BOX:_n}),It=()=>{for(let R in Tt)R!=="me"&&(Tt[R].room,p.told);p.told&&(xt.rest(p.told),p.told=null)};function Dt(R,D){let F=R.reduce(($,ct,wt)=>wt?$+Math.hypot(ct[0]-R[wt-1][0],ct[1]-R[wt-1][1],ct[2]-R[wt-1][2]):0,0);V.walk(R,F>6?2.75:F>3?2.2:1.45),V.zone=D}function*Kt(){if(V.t.sit){V.t.sit=0,yield .12;let R=js[V.spot];R?.sit&&(V.walk([[V.p.x,V.p.y,V.p.z],R.at],1.2),yield()=>!V.path)}}function ee(){let R=V.spot&&js[V.spot];if(!R)return[];let D=[...R.way].reverse();return V.spot=null,D}function*Lt(R){V.relax(),V.lookAt=null,V.drive=null,It(),p.told=R;let D=js[R];if(V.spot!==R||V.p.distanceTo(Et.set(...D.at))>.6){let F=V.spot;yield*Kt();let $=ee();V.feel("listening"),p.mode="follow",Dt($o([V.p.x,V.p.y,V.p.z],$,V.zone,D.at,D.z,D.way),D.z),xt.greet(R),yield()=>V.len-V.s<1.5||!V.path,p.mode=R,p.soft=4.2,yield()=>!V.path,V.spot=R}else yield*Kt(),V.walk([[V.p.x,V.p.y,V.p.z],D.at],1.2),yield()=>!V.path,p.mode=R;p.soft=0,V.yawTo=D.ry,D.sit&&(yield()=>V.yawTo==null,V.t.sit=1,V.walk([[V.p.x,V.p.y,V.p.z],D.sit],.75),V.face1=!0,yield()=>!V.path),yield .15,yield*xt.play(R)}let ge=(R,D)=>{let F=Et.set(R/k*2-1,1-D/dt*2,-1).unproject(g).clone();return new ns(F,new Y(R/k*2-1,1-D/dt*2,1).unproject(g).sub(F).normalize())},Ue=(R,D)=>{let F=ge(R,D),$=new Y,ct=null,wt=1e9;for(let Ut of In){let Gt=$s(Ut),oe=F.intersectBox(new Kn(new Y(...Gt[0]),new Y(Gt[1][0],Gt[1][1],Gt[1][2])),$);if(oe){let Zt=oe.distanceTo(F.origin);Zt<wt&&(wt=Zt,ct=Ut)}}let Pt=null;for(let[Ut,Gt,oe,Zt,jt,Ee]of Ou){if(Math.abs(F.direction.y)<1e-4)continue;let fn=(Gt-F.origin.y)/F.direction.y;if(fn<=0)continue;let cn=F.at(fn,new Y);cn.x>=oe&&cn.x<=Zt&&cn.z>=jt&&cn.z<=Ee&&(!Pt||fn<Pt.k)&&(Pt={k:fn,z:Ut,p:[cn.x,Gt,cn.z]})}return{room:ct,floor:Pt&&Pt.k<wt+3.2?Pt:null,rd:wt}};function Ae(R){Te(R.p),Dn(),Vn.length=0,p.open=1,p.dark=0,p.auto=!1,Ce.bs=0,V.relax(),V.feel("listening"),V.lookAt=null,It(),p.room=null,Li((function*(){yield*Kt();let D=ee();p.mode="follow",Dt($o([V.p.x,V.p.y,V.p.z],D,V.zone,R.p,R.z),R.z),yield()=>!V.path,V.lookAt="cam",V.feel("relieved")})(),"walk"),X()}function Te(R){Ce.rx=R[0],Ce.ry=R[1],Ce.rz=R[2],Ce.ring=.01,Vn.push({o:Ce,k:"ring",v:1,t:p.now,dur:.45,e:D=>D,a:null},{o:Ce,k:"ring",v:0,t:p.now+.5,dur:.01,e:D=>D,a:null})}let Ie={st:p,view:At,gl:h,cam:g,scene:d,people:Tt,prop:et,spot:Ce,FR:qt,script:Ln,F:Ko,get room(){return p.room},size(R,D,F){R&&D&&(k=R,dt=D),F&&(rt=F),h.setSize(k,dt,!1),p.sized||(p.sized=1,bn(0,!0)),ai=Math.max(ai,1),X()},reset(R){Dn(),Vn.length=0;for(let D in Ce)delete Ce[D];p.told=null,p.room=null,p.plan=0,p.mode="whole",p.soft=0,p.spin=p.spinTo=0,p.open=R?1:0,p.dark=R?0:1,p.lamp=[0,0,0,0,0,0,0],Ce.ax=R?9:-5.2,Ce.door=Ce.dk=R?1:0,Ce.lean=0;for(let D of In)xt.rest(D,!0);for(let D in Tt){let F=Tt[D];F.path=null,F.v=0,F.relax(),D!=="me"&&(F.p.set(...F.home),F.yaw=F.home.ry)}V.zone="g",V.spot="reception",V.t.sit=V.c.sit=0,V.hidden=!1,V.root.visible=!0,R?(V.p.set(-1.6,.006,1.2),V.spot=null,V.yaw=-.25,V.lookAt="cam",V.feel("relieved")):xt.inAuto(),u.value.fill(R?1:0),u.value[7]=1,ps(1/60,!0);for(let D=0;D<40;D++)for(let F in Tt)Tt[F].update(.05,p.now,tr.copy(g.position),!0);ai=2,X()},opening(R){Ie.reset(!1),p.auto=!0,Li(xt.arrive(R),"open"),X()},finish(){if(!p.auto)return;Dn(),Vn.length=0;let R=p.open,D=At;p.auto=!1,Qs(p,"open",1,.45),Ce.ax=9,Ce.door=1,Ce.lean=0,p.dark=0,p.mode="whole";for(let F of In)xt.rest(F);V.relax(),V.c.sit=V.t.sit=0,(V.p.z>1.7||xt.riding)&&(xt.riding=!1,V.p.set(-1.6,.006,1.2),V.yaw=-.25),V.path=null,V.v=0,V.zone="g",V.spot=null,V.p.y=.006,V.lookAt="cam",V.feel("relieved"),X()},go(R){if(p.auto&&Ie.finish(),!R){p.mode="whole",p.room=null,p.soft=4,p.spinTo=0,V.lookAt="cam",X();return}p.soft=0,Dn(),Vn.length=0,p.open=1,p.dark=0,Ce.ax=9,Ce.door=1,Ce.lean=0,Ce.bs=0,Ce.ring=0,p.spinTo=0,p.room=R,Li(Lt(R),"visit"),X()},jump(R,D=60){Ie.go(R);let F=js[R];Dn(),V.path=null,V.v=0,V.p.set(...F.sit||F.at),V.yaw=F.ry,V.yawTo=null,V.zone=F.z,V.spot=R,V.t.sit=V.c.sit=F.sit?1:0,It(),p.told=R,p.mode=R,Li(xt.play(R),"visit");for(let $=0;$<700&&$<D*40+30&&(Ln.length||$<80);$++)ps(1/40,!0);D<60&&Dn()},key(R,D){let F=R||D?1.6:0;if(F){if(p.auto&&Ie.finish(),p.keyed!==1&&(p.keyed=1,Dn(),Vn.length=0,V.path=null,V.lookAt=null,V.relax(),V.feel("listening"),It(),p.room=null,p.mode="follow",V.t.sit||V.spot)){V.t.sit=0;let $=V.spot&&js[V.spot];if($&&$.z!=="h"){let ct=ee();Dt($o([V.p.x,V.p.y,V.p.z],ct,V.zone,[(ct.at(-1)||$.at)[0],Jo[$.z],kn-.1],$.z),$.z),p.keyed=2}}V.path||(V.drive={v:F,yaw:Math.atan2(R,D)},p.kx=R,p.kz=D)}else p.keyed=0,V.drive&&(V.drive.v=0);X()},spin(R){p.spinTo=xe(R,p.mode==="whole"||p.mode==="follow"?-.75:-.42,p.mode==="whole"||p.mode==="follow"?.75:.42),X()},poly(R){let[D,F]=$s(R),$=F[2]+(R==="online"?0:.05);Sn();let ct=R==="online",wt=D[1]-.06,Pt=D[1]+1.06,Ut=(D[0]+F[0])/2;return(ct?[[D[0]-.05,wt,D[2]-.05],[D[0]-.05,wt,$],[F[0]+.06,wt,$],[F[0]+.06,Pt,$],[F[0]+.06,Pt,D[2]],[Ut,D[1]+1.46,D[2]],[D[0]-.05,Pt,D[2]]]:[[D[0],D[1]],[F[0],D[1]],[F[0],F[1]-.05],[D[0],F[1]-.05]]).map(([Gt,oe,Zt=$])=>{let jt=Et.set(Gt,oe,Zt).project(g);return[+(jt.x*50+50).toFixed(1),+(50-jt.y*50).toFixed(1)]})},screen(R){let D=Et.set(...R).project(g);return[(D.x*.5+.5)*k,(.5-D.y*.5)*dt]},hit:Ue,walkTo:Ae,ask:X,at(R){let D=Math.max(1,Math.round(R/.02));for(let F=0;F<D;F++)ps(R/D),Sn()},shot(){ai=1,p.frames|=1,p.frames++;for(let R in Tt)Tt[R].shut=0;H()},info:()=>({tris:h.info.render.triangles,calls:h.info.render.calls,made:p.made,bones:Ft.length}),dispose(){p.dead=!0,cancelAnimationFrame(p.raf),Qe.forEach(R=>R()),Dn(),h.dispose()}},Ct=V.update.bind(V);V.update=(R,D,F,$)=>{if(V.drive&&V.v>0){let ct=Math.sin(V.yaw)*V.v*R,wt=Math.cos(V.yaw)*V.v*R,Pt=(Ut,Gt)=>{let oe=Fu(V.p.x+Ut,V.p.y,V.p.z+Gt);return oe?(V.p.set(V.p.x+Ut,oe.y,V.p.z+Gt),V.zone=oe.z,!0):!1};if(!Pt(ct,wt)&&!Pt(ct,0)&&!Pt(0,wt)&&(V.v*=.8),V.spot=null,p.kz<0&&V.drive.v&&V.p.z<.9&&V.p.z>.7){let Ut=er(V.p);Ut>=0&&Ut<6&&(V.drive=null,p.keyed=0,t?.(In[Ut]))}V.zone==="h"&&V.p.x>2&&V.drive?.v&&(V.drive=null,p.keyed=0,t?.("online"))}return Ct(R,D,F,$)};let Qe=[],ne=(R,D,F,$)=>{R.addEventListener(D,F,$),Qe.push(()=>R.removeEventListener(D,F,$))},Pe=null;n.style.touchAction="pan-y";let wn=R=>{let D=n.getBoundingClientRect();return[R.clientX-D.left,R.clientY-D.top]};ne(n,"pointerdown",R=>{let[D,F]=wn(R);s?.(),Pe={x:D,y:F,s:p.spinTo,m:0},X()}),ne(n,"pointermove",R=>{let[D,F]=wn(R);if(Pe&&(R.pointerType!=="mouse"||R.buttons))Pe.m=Math.max(Pe.m,Math.abs(D-Pe.x),Math.abs(F-Pe.y)),Pe.m>7&&!a&&Ie.spin(Pe.s-(D-Pe.x)/k*2);else if(R.pointerType==="mouse"&&!a){if(yt=[xe(D/k*2-1,-1,1),xe(F/dt*2-1,-1,1)],!p.auto){let $=Ue(D,F);n.classList.toggle("point",!!($.room||$.floor))}X()}});let Xn=R=>{if(Pe&&R.type==="pointerup"&&Pe.m<9){let D=Ue(...wn(R)),F=D.room,$=p.room&&p.mode===p.room;p.auto&&Ie.finish(),r?.(),F&&(F!==p.room||!$)?t?.(F):D.floor&&!(F&&D.rd<D.floor.k-2.6)?(Ae(D.floor),t?.(null)):F&&t?.(F)}Pe=null};ne(n,"pointerup",Xn),ne(n,"pointercancel",Xn),ne(n,"pointerleave",()=>{yt=[0,0],X()});let vi=new IntersectionObserver(([R])=>{p.seen=R.isIntersecting,p.vis=p.seen&&!document.hidden,p.last=0,p.vis&&X()});return x||vi.observe(n),Qe.push(()=>vi.disconnect()),ne(document,"visibilitychange",()=>{p.vis=!document.hidden&&p.seen!==!1,p.last=0,p.vis&&X()}),ne(n,"webglcontextlost",R=>{R.preventDefault(),i?.()}),Ie.reset(!1),h.compileAsync&&await h.compileAsync(d,g).catch(()=>{}),Ie}export{Ko as F,In as ORDER,Wy as clinic};
