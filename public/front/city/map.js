var Lc=0,hl=1,Nc=2;var Ci=1,Dc=2,fs=3,li=0,$e=1,nn=2,Nn=0,ds=1,ul=2,fl=3,dl=4,er=5;var Dn=100,Uc=101,Fc=102,Oc=103,Bc=104,zc=200,Ri=201,kc=202,Vc=203,pl=204,ml=205,Gc=206,Hc=207,Wc=208,Xc=209,qc=210,Yc=211,Zc=212,Jc=213,$c=214,Jr=0,$r=1,Kr=2,ts=3,Qr=4,jr=5,ta=6,ea=7,Ea=0,Kc=1,Qc=2,Tn=0,gl=1,_l=2,xl=3,vl=4,yl=5,Ml=6,Sl=7;var bl=300,ci=301,Pi=302,Ca=303,Ra=304,nr=306,na=1e3,Rn=1001,ia=1002,Ce=1003,jc=1004;var ir=1005;var Ge=1006,Pa=1007;var hi=1008;var sn=1009,wl=1010,Tl=1011,ps=1012,Ia=1013,An=1014,un=1015,fn=1016,La=1017,Na=1018,ms=1020,Al=35902,El=35899,Cl=1021,Rl=1022,rn=1023,Pn=1026,ui=1027,Pl=1028,Da=1029,fi=1030,Ua=1031;var Fa=1033,sr=33776,rr=33777,ar=33778,or=33779,Oa=35840,Ba=35841,za=35842,ka=35843,Va=36196,Ga=37492,Ha=37496,Wa=37488,Xa=37489,lr=37490,qa=37491,Ya=37808,Za=37809,Ja=37810,$a=37811,Ka=37812,Qa=37813,ja=37814,to=37815,eo=37816,no=37817,io=37818,so=37819,ro=37820,ao=37821,oo=36492,lo=36494,co=36495,ho=36283,uo=36284,cr=36285,fo=36286;var Ds=2300,sa=2301,Yr=2302,jo=2303,tl=2400,el=2401,nl=2402;var th=3200;var po=0,eh=1,Zn="",cn="srgb",Us="srgb-linear",Fs="linear",ge="srgb";var Zr=7680;var nh=519,ih=512,sh=513,rh=514,mo=515,ah=516,oh=517,go=518,lh=519,ch=35044,Ii=35048;var hr="300 es",bn=2e3,es=2001;function su(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function ru(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Os(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function hh(){let n=Os("canvas");return n.style.display="block",n}var ac={},ns=null;function Il(...n){let t="THREE."+n.shift();ns?ns("log",t,...n):console.log(t,...n)}function uh(n){let t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Yt(...n){n=uh(n);let t="THREE."+n.shift();if(ns)ns("warn",t,...n);else{let e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function Zt(...n){n=uh(n);let t="THREE."+n.shift();if(ns)ns("error",t,...n);else{let e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function bi(...n){let t=n.join(" ");t in ac||(ac[t]=!0,Yt(...n))}function fh(n,t,e){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var dh={[Jr]:$r,[Kr]:ta,[Qr]:ea,[ts]:jr,[$r]:Jr,[ta]:Kr,[ea]:Qr,[jr]:ts},In=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},qe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Po=Math.PI/180,ra=180/Math.PI;function ur(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(qe[n&255]+qe[n>>8&255]+qe[n>>16&255]+qe[n>>24&255]+"-"+qe[t&255]+qe[t>>8&255]+"-"+qe[t>>16&15|64]+qe[t>>24&255]+"-"+qe[e&63|128]+qe[e>>8&255]+"-"+qe[e>>16&255]+qe[e>>24&255]+qe[i&255]+qe[i>>8&255]+qe[i>>16&255]+qe[i>>24&255]).toLowerCase()}function le(n,t,e){return Math.max(t,Math.min(e,n))}function au(n,t){return(n%t+t)%t}function Io(n,t,e){return(1-e)*n+e*t}function Cs(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:case Uint8ClampedArray:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function je(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var Fl=class Fl{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=le(this.x,t.x,e.x),this.y=le(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=le(this.x,t,e),this.y=le(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(le(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(le(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*s+t.x,this.y=r*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Fl.prototype.isVector2=!0;var ie=Fl,gn=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,a,o){let l=i[s+0],c=i[s+1],f=i[s+2],p=i[s+3],u=r[a+0],d=r[a+1],g=r[a+2],w=r[a+3];if(p!==w||l!==u||c!==d||f!==g){let m=l*u+c*d+f*g+p*w;m<0&&(u=-u,d=-d,g=-g,w=-w,m=-m);let h=1-o;if(m<.9995){let C=Math.acos(m),N=Math.sin(C);h=Math.sin(h*C)/N,o=Math.sin(o*C)/N,l=l*h+u*o,c=c*h+d*o,f=f*h+g*o,p=p*h+w*o}else{l=l*h+u*o,c=c*h+d*o,f=f*h+g*o,p=p*h+w*o;let C=1/Math.sqrt(l*l+c*c+f*f+p*p);l*=C,c*=C,f*=C,p*=C}}t[e]=l,t[e+1]=c,t[e+2]=f,t[e+3]=p}static multiplyQuaternionsFlat(t,e,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],f=i[s+3],p=r[a],u=r[a+1],d=r[a+2],g=r[a+3];return t[e]=o*g+f*p+l*d-c*u,t[e+1]=l*g+f*u+c*p-o*d,t[e+2]=c*g+f*d+o*u-l*p,t[e+3]=f*g-o*p-l*u-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),f=o(s/2),p=o(r/2),u=l(i/2),d=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=u*f*p+c*d*g,this._y=c*d*p-u*f*g,this._z=c*f*g+u*d*p,this._w=c*f*p-u*d*g;break;case"YXZ":this._x=u*f*p+c*d*g,this._y=c*d*p-u*f*g,this._z=c*f*g-u*d*p,this._w=c*f*p+u*d*g;break;case"ZXY":this._x=u*f*p-c*d*g,this._y=c*d*p+u*f*g,this._z=c*f*g+u*d*p,this._w=c*f*p-u*d*g;break;case"ZYX":this._x=u*f*p-c*d*g,this._y=c*d*p+u*f*g,this._z=c*f*g-u*d*p,this._w=c*f*p+u*d*g;break;case"YZX":this._x=u*f*p+c*d*g,this._y=c*d*p+u*f*g,this._z=c*f*g-u*d*p,this._w=c*f*p-u*d*g;break;case"XZY":this._x=u*f*p-c*d*g,this._y=c*d*p-u*f*g,this._z=c*f*g+u*d*p,this._w=c*f*p+u*d*g;break;default:Yt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],f=e[6],p=e[10],u=i+o+p;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(f-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>p){let d=2*Math.sqrt(1+i-o-p);this._w=(f-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>p){let d=2*Math.sqrt(1+o-i-p);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+f)/d}else{let d=2*Math.sqrt(1+p-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+f)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(le(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,f=e._w;return this._x=i*f+a*o+s*c-r*l,this._y=s*f+a*l+r*o-i*c,this._z=r*f+a*c+i*l-s*o,this._w=a*f-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),f=Math.sin(c);l=Math.sin(l*c)/f,e=Math.sin(e*c)/f,this._x=this._x*l+i*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Ol=class Ol{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(oc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(oc.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*i),f=2*(o*e-r*s),p=2*(r*i-a*e);return this.x=e+l*c+a*p-o*f,this.y=i+l*f+o*c-r*p,this.z=s+l*p+r*f-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=le(this.x,t.x,e.x),this.y=le(this.y,t.y,e.y),this.z=le(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=le(this.x,t,e),this.y=le(this.y,t,e),this.z=le(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(le(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Lo.copy(this).projectOnVector(t),this.sub(Lo)}reflect(t){return this.sub(Lo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(le(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Ol.prototype.isVector3=!0;var j=Ol,Lo=new j,oc=new gn,Bl=class Bl{constructor(t,e,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c)}set(t,e,i,s,r,a,o,l,c){let f=this.elements;return f[0]=t,f[1]=s,f[2]=o,f[3]=e,f[4]=r,f[5]=l,f[6]=i,f[7]=a,f[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],f=i[4],p=i[7],u=i[2],d=i[5],g=i[8],w=s[0],m=s[3],h=s[6],C=s[1],N=s[4],T=s[7],E=s[2],I=s[5],B=s[8];return r[0]=a*w+o*C+l*E,r[3]=a*m+o*N+l*I,r[6]=a*h+o*T+l*B,r[1]=c*w+f*C+p*E,r[4]=c*m+f*N+p*I,r[7]=c*h+f*T+p*B,r[2]=u*w+d*C+g*E,r[5]=u*m+d*N+g*I,r[8]=u*h+d*T+g*B,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],f=t[8];return e*a*f-e*o*c-i*r*f+i*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],f=t[8],p=f*a-o*c,u=o*l-f*r,d=c*r-a*l,g=e*p+i*u+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let w=1/g;return t[0]=p*w,t[1]=(s*c-f*i)*w,t[2]=(o*i-s*a)*w,t[3]=u*w,t[4]=(f*e-s*l)*w,t[5]=(s*r-o*e)*w,t[6]=d*w,t[7]=(i*l-c*e)*w,t[8]=(a*e-i*r)*w,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return bi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(No.makeScale(t,e)),this}rotate(t){return bi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(No.makeRotation(-t)),this}translate(t,e){return bi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(No.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Bl.prototype.isMatrix3=!0;var Qt=Bl,No=new Qt,lc=new Qt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),cc=new Qt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ou(){let n={enabled:!0,workingColorSpace:Us,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ge&&(s.r=Xn(s.r),s.g=Xn(s.g),s.b=Xn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ge&&(s.r=ji(s.r),s.g=ji(s.g),s.b=ji(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Zn?Fs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return bi("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return bi("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Us]:{primaries:t,whitePoint:i,transfer:Fs,toXYZ:lc,fromXYZ:cc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:cn},outputColorSpaceConfig:{drawingBufferColorSpace:cn}},[cn]:{primaries:t,whitePoint:i,transfer:ge,toXYZ:lc,fromXYZ:cc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:cn}}}),n}var ae=ou();function Xn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ji(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var ki,aa=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{ki===void 0&&(ki=Os("canvas")),ki.width=t.width,ki.height=t.height;let s=ki.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=ki}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Os("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Xn(r[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Xn(e[i]/255)*255):e[i]=Xn(e[i]);return{data:e,width:t.width,height:t.height}}else return Yt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},lu=0,is=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:lu++}),this.uuid=ur(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Do(s[a].image)):r.push(Do(s[a]))}else r=Do(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function Do(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?aa.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Yt("Texture: Unable to serialize Texture."),{})}var cu=0,Uo=new j,en=class n extends In{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=Rn,s=Rn,r=Ge,a=hi,o=rn,l=sn,c=n.DEFAULT_ANISOTROPY,f=Zn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:cu++}),this.uuid=ur(),this.name="",this.source=new is(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ie(0,0),this.repeat=new ie(1,1),this.center=new ie(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Qt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Uo).x}get height(){return this.source.getSize(Uo).y}get depth(){return this.source.getSize(Uo).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Yt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Yt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==bl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case na:t.x=t.x-Math.floor(t.x);break;case Rn:t.x=t.x<0?0:1;break;case ia:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case na:t.y=t.y-Math.floor(t.y);break;case Rn:t.y=t.y<0?0:1;break;case ia:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};en.DEFAULT_IMAGE=null;en.DEFAULT_MAPPING=bl;en.DEFAULT_ANISOTROPY=1;var zl=class zl{constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,l=t.elements,c=l[0],f=l[4],p=l[8],u=l[1],d=l[5],g=l[9],w=l[2],m=l[6],h=l[10];if(Math.abs(f-u)<.01&&Math.abs(p-w)<.01&&Math.abs(g-m)<.01){if(Math.abs(f+u)<.1&&Math.abs(p+w)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+h-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let N=(c+1)/2,T=(d+1)/2,E=(h+1)/2,I=(f+u)/4,B=(p+w)/4,v=(g+m)/4;return N>T&&N>E?N<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(N),s=I/i,r=B/i):T>E?T<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(T),i=I/s,r=v/s):E<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),i=B/r,s=v/r),this.set(i,s,r,e),this}let C=Math.sqrt((m-g)*(m-g)+(p-w)*(p-w)+(u-f)*(u-f));return Math.abs(C)<.001&&(C=1),this.x=(m-g)/C,this.y=(p-w)/C,this.z=(u-f)/C,this.w=Math.acos((c+d+h-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=le(this.x,t.x,e.x),this.y=le(this.y,t.y,e.y),this.z=le(this.z,t.z,e.z),this.w=le(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=le(this.x,t,e),this.y=le(this.y,t,e),this.z=le(this.z,t,e),this.w=le(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(le(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};zl.prototype.isVector4=!0;var be=zl,oa=class extends In{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ge,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new be(0,0,t,e),this.scissorTest=!1,this.viewport=new be(0,0,t,e),this.textures=[];let s={width:t,height:e,depth:i.depth},r=new en(s),a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Ge,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new is(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},He=class extends oa{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Bs=class extends en{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Ce,this.minFilter=Ce,this.wrapR=Rn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var la=class extends en{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Ce,this.minFilter=Ce,this.wrapR=Rn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Aa=class Aa{constructor(t,e,i,s,r,a,o,l,c,f,p,u,d,g,w,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,a,o,l,c,f,p,u,d,g,w,m)}set(t,e,i,s,r,a,o,l,c,f,p,u,d,g,w,m){let h=this.elements;return h[0]=t,h[4]=e,h[8]=i,h[12]=s,h[1]=r,h[5]=a,h[9]=o,h[13]=l,h[2]=c,h[6]=f,h[10]=p,h[14]=u,h[3]=d,h[7]=g,h[11]=w,h[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Aa().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,s=1/Vi.setFromMatrixColumn(t,0).length(),r=1/Vi.setFromMatrixColumn(t,1).length(),a=1/Vi.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),f=Math.cos(r),p=Math.sin(r);if(t.order==="XYZ"){let u=a*f,d=a*p,g=o*f,w=o*p;e[0]=l*f,e[4]=-l*p,e[8]=c,e[1]=d+g*c,e[5]=u-w*c,e[9]=-o*l,e[2]=w-u*c,e[6]=g+d*c,e[10]=a*l}else if(t.order==="YXZ"){let u=l*f,d=l*p,g=c*f,w=c*p;e[0]=u+w*o,e[4]=g*o-d,e[8]=a*c,e[1]=a*p,e[5]=a*f,e[9]=-o,e[2]=d*o-g,e[6]=w+u*o,e[10]=a*l}else if(t.order==="ZXY"){let u=l*f,d=l*p,g=c*f,w=c*p;e[0]=u-w*o,e[4]=-a*p,e[8]=g+d*o,e[1]=d+g*o,e[5]=a*f,e[9]=w-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let u=a*f,d=a*p,g=o*f,w=o*p;e[0]=l*f,e[4]=g*c-d,e[8]=u*c+w,e[1]=l*p,e[5]=w*c+u,e[9]=d*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let u=a*l,d=a*c,g=o*l,w=o*c;e[0]=l*f,e[4]=w-u*p,e[8]=g*p+d,e[1]=p,e[5]=a*f,e[9]=-o*f,e[2]=-c*f,e[6]=d*p+g,e[10]=u-w*p}else if(t.order==="XZY"){let u=a*l,d=a*c,g=o*l,w=o*c;e[0]=l*f,e[4]=-p,e[8]=c*f,e[1]=u*p+w,e[5]=a*f,e[9]=d*p-g,e[2]=g*p-d,e[6]=o*f,e[10]=w*p+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(hu,t,uu)}lookAt(t,e,i){let s=this.elements;return on.subVectors(t,e),on.lengthSq()===0&&(on.z=1),on.normalize(),$n.crossVectors(i,on),$n.lengthSq()===0&&(Math.abs(i.z)===1?on.x+=1e-4:on.z+=1e-4,on.normalize(),$n.crossVectors(i,on)),$n.normalize(),wr.crossVectors(on,$n),s[0]=$n.x,s[4]=wr.x,s[8]=on.x,s[1]=$n.y,s[5]=wr.y,s[9]=on.y,s[2]=$n.z,s[6]=wr.z,s[10]=on.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],f=i[1],p=i[5],u=i[9],d=i[13],g=i[2],w=i[6],m=i[10],h=i[14],C=i[3],N=i[7],T=i[11],E=i[15],I=s[0],B=s[4],v=s[8],L=s[12],F=s[1],z=s[5],q=s[9],Z=s[13],k=s[2],Y=s[6],y=s[10],_=s[14],M=s[3],b=s[7],A=s[11],R=s[15];return r[0]=a*I+o*F+l*k+c*M,r[4]=a*B+o*z+l*Y+c*b,r[8]=a*v+o*q+l*y+c*A,r[12]=a*L+o*Z+l*_+c*R,r[1]=f*I+p*F+u*k+d*M,r[5]=f*B+p*z+u*Y+d*b,r[9]=f*v+p*q+u*y+d*A,r[13]=f*L+p*Z+u*_+d*R,r[2]=g*I+w*F+m*k+h*M,r[6]=g*B+w*z+m*Y+h*b,r[10]=g*v+w*q+m*y+h*A,r[14]=g*L+w*Z+m*_+h*R,r[3]=C*I+N*F+T*k+E*M,r[7]=C*B+N*z+T*Y+E*b,r[11]=C*v+N*q+T*y+E*A,r[15]=C*L+N*Z+T*_+E*R,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],f=t[2],p=t[6],u=t[10],d=t[14],g=t[3],w=t[7],m=t[11],h=t[15],C=l*d-c*u,N=o*d-c*p,T=o*u-l*p,E=a*d-c*f,I=a*u-l*f,B=a*p-o*f;return e*(w*C-m*N+h*T)-i*(g*C-m*E+h*I)+s*(g*N-w*E+h*B)-r*(g*T-w*I+m*B)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],f=t[10];return e*(a*f-o*c)-i*(r*f-o*l)+s*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],f=t[8],p=t[9],u=t[10],d=t[11],g=t[12],w=t[13],m=t[14],h=t[15],C=e*o-i*a,N=e*l-s*a,T=e*c-r*a,E=i*l-s*o,I=i*c-r*o,B=s*c-r*l,v=f*w-p*g,L=f*m-u*g,F=f*h-d*g,z=p*m-u*w,q=p*h-d*w,Z=u*h-d*m,k=C*Z-N*q+T*z+E*F-I*L+B*v;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let Y=1/k;return t[0]=(o*Z-l*q+c*z)*Y,t[1]=(s*q-i*Z-r*z)*Y,t[2]=(w*B-m*I+h*E)*Y,t[3]=(u*I-p*B-d*E)*Y,t[4]=(l*F-a*Z-c*L)*Y,t[5]=(e*Z-s*F+r*L)*Y,t[6]=(m*T-g*B-h*N)*Y,t[7]=(f*B-u*T+d*N)*Y,t[8]=(a*q-o*F+c*v)*Y,t[9]=(i*F-e*q-r*v)*Y,t[10]=(g*I-w*T+h*C)*Y,t[11]=(p*T-f*I-d*C)*Y,t[12]=(o*L-a*z-l*v)*Y,t[13]=(e*z-i*L+s*v)*Y,t[14]=(w*N-g*E-m*C)*Y,t[15]=(f*E-p*N+u*C)*Y,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,f=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,f*o+i,f*l-s*a,0,c*l-s*o,f*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,a){return this.set(1,i,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,f=a+a,p=o+o,u=r*c,d=r*f,g=r*p,w=a*f,m=a*p,h=o*p,C=l*c,N=l*f,T=l*p,E=i.x,I=i.y,B=i.z;return s[0]=(1-(w+h))*E,s[1]=(d+T)*E,s[2]=(g-N)*E,s[3]=0,s[4]=(d-T)*I,s[5]=(1-(u+h))*I,s[6]=(m+C)*I,s[7]=0,s[8]=(g+N)*B,s[9]=(m-C)*B,s[10]=(1-(u+w))*B,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=Vi.set(s[0],s[1],s[2]).length(),o=Vi.set(s[4],s[5],s[6]).length(),l=Vi.set(s[8],s[9],s[10]).length();r<0&&(a=-a),vn.copy(this);let c=1/a,f=1/o,p=1/l;return vn.elements[0]*=c,vn.elements[1]*=c,vn.elements[2]*=c,vn.elements[4]*=f,vn.elements[5]*=f,vn.elements[6]*=f,vn.elements[8]*=p,vn.elements[9]*=p,vn.elements[10]*=p,e.setFromRotationMatrix(vn),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,s,r,a,o=bn,l=!1){let c=this.elements,f=2*r/(e-t),p=2*r/(i-s),u=(e+t)/(e-t),d=(i+s)/(i-s),g,w;if(l)g=r/(a-r),w=a*r/(a-r);else if(o===bn)g=-(a+r)/(a-r),w=-2*a*r/(a-r);else if(o===es)g=-a/(a-r),w=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=f,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=p,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=w,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,a,o=bn,l=!1){let c=this.elements,f=2/(e-t),p=2/(i-s),u=-(e+t)/(e-t),d=-(i+s)/(i-s),g,w;if(l)g=1/(a-r),w=a/(a-r);else if(o===bn)g=-2/(a-r),w=-(a+r)/(a-r);else if(o===es)g=-1/(a-r),w=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=f,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=p,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=w,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};Aa.prototype.isMatrix4=!0;var oe=Aa,Vi=new j,vn=new oe,hu=new j(0,0,0),uu=new j(1,1,1),$n=new j,wr=new j,on=new j,hc=new oe,uc=new gn,wn=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],f=s[9],p=s[2],u=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(le(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-f,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-le(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-p,r),this._z=0);break;case"ZXY":this._x=Math.asin(le(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-p,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-le(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(le(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,c),this._y=Math.atan2(-p,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-le(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-f,d),this._y=0);break;default:Yt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return hc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(hc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return uc.setFromEuler(this),this.setFromQuaternion(uc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};wn.DEFAULT_ORDER="XYZ";var zs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},fu=0,fc=new j,Gi=new gn,kn=new oe,Tr=new j,Rs=new j,du=new j,pu=new gn,dc=new j(1,0,0),pc=new j(0,1,0),mc=new j(0,0,1),gc={type:"added"},mu={type:"removed"},Hi={type:"childadded",child:null},Fo={type:"childremoved",child:null},We=class n extends In{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:fu++}),this.uuid=ur(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new j,e=new wn,i=new gn,s=new j(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new oe},normalMatrix:{value:new Qt}}),this.matrix=new oe,this.matrixWorld=new oe,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new zs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Gi.setFromAxisAngle(t,e),this.quaternion.multiply(Gi),this}rotateOnWorldAxis(t,e){return Gi.setFromAxisAngle(t,e),this.quaternion.premultiply(Gi),this}rotateX(t){return this.rotateOnAxis(dc,t)}rotateY(t){return this.rotateOnAxis(pc,t)}rotateZ(t){return this.rotateOnAxis(mc,t)}translateOnAxis(t,e){return fc.copy(t).applyQuaternion(this.quaternion),this.position.add(fc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(dc,t)}translateY(t){return this.translateOnAxis(pc,t)}translateZ(t){return this.translateOnAxis(mc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(kn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Tr.copy(t):Tr.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Rs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?kn.lookAt(Rs,Tr,this.up):kn.lookAt(Tr,Rs,this.up),this.quaternion.setFromRotationMatrix(kn),s&&(kn.extractRotation(s.matrixWorld),Gi.setFromRotationMatrix(kn),this.quaternion.premultiply(Gi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Zt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(gc),Hi.child=t,this.dispatchEvent(Hi),Hi.child=null):Zt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(mu),Fo.child=t,this.dispatchEvent(Fo),Fo.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),kn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),kn.multiply(t.parent.matrixWorld)),t.applyMatrix4(kn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(gc),Hi.child=t,this.dispatchEvent(Hi),Hi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Rs,t,du),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Rs,pu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*s,r[13]+=i-r[1]*e-r[5]*i-r[9]*s,r[14]+=s-r[2]*e-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,f=l.length;c<f;c++){let p=l[c];r(t.shapes,p)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),f=a(t.images),p=a(t.shapes),u=a(t.skeletons),d=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),f.length>0&&(i.images=f),p.length>0&&(i.shapes=p),u.length>0&&(i.skeletons=u),d.length>0&&(i.animations=d),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){let l=[];for(let c in o){let f=o[c];delete f.metadata,l.push(f)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};We.DEFAULT_UP=new j(0,1,0);We.DEFAULT_MATRIX_AUTO_UPDATE=!0;We.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Si=class extends We{constructor(){super(),this.isGroup=!0,this.type="Group"}},gu={type:"move"},ss=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Si,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Si,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new j,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new j),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Si,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new j,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new j,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let w of t.hand.values()){let m=e.getJointPose(w,i),h=this._getHandJoint(c,w);m!==null&&(h.matrix.fromArray(m.transform.matrix),h.matrix.decompose(h.position,h.rotation,h.scale),h.matrixWorldNeedsUpdate=!0,h.jointRadius=m.radius),h.visible=m!==null}let f=c.joints["index-finger-tip"],p=c.joints["thumb-tip"],u=f.position.distanceTo(p.position),d=.02,g=.005;c.inputState.pinching&&u>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(gu)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Si;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},ph={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Kn={h:0,s:0,l:0},Ar={h:0,s:0,l:0};function Oo(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var $t=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=cn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ae.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=ae.workingColorSpace){return this.r=t,this.g=e,this.b=i,ae.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=ae.workingColorSpace){if(t=au(t,1),e=le(e,0,1),i=le(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=Oo(a,r,t+1/3),this.g=Oo(a,r,t),this.b=Oo(a,r,t-1/3)}return ae.colorSpaceToWorking(this,s),this}setStyle(t,e=cn){function i(r){r!==void 0&&parseFloat(r)<1&&Yt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Yt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Yt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=cn){let i=ph[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Yt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Xn(t.r),this.g=Xn(t.g),this.b=Xn(t.b),this}copyLinearToSRGB(t){return this.r=ji(t.r),this.g=ji(t.g),this.b=ji(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=cn){return ae.workingToColorSpace(Ye.copy(this),t),Math.round(le(Ye.r*255,0,255))*65536+Math.round(le(Ye.g*255,0,255))*256+Math.round(le(Ye.b*255,0,255))}getHexString(t=cn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ae.workingColorSpace){ae.workingToColorSpace(Ye.copy(this),e);let i=Ye.r,s=Ye.g,r=Ye.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,f=(o+a)/2;if(o===a)l=0,c=0;else{let p=a-o;switch(c=f<=.5?p/(a+o):p/(2-a-o),a){case i:l=(s-r)/p+(s<r?6:0);break;case s:l=(r-i)/p+2;break;case r:l=(i-s)/p+4;break}l/=6}return t.h=l,t.s=c,t.l=f,t}getRGB(t,e=ae.workingColorSpace){return ae.workingToColorSpace(Ye.copy(this),e),t.r=Ye.r,t.g=Ye.g,t.b=Ye.b,t}getStyle(t=cn){ae.workingToColorSpace(Ye.copy(this),t);let e=Ye.r,i=Ye.g,s=Ye.b;return t!==cn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Kn),this.setHSL(Kn.h+t,Kn.s+e,Kn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Kn),t.getHSL(Ar);let i=Io(Kn.h,Ar.h,e),s=Io(Kn.s,Ar.s,e),r=Io(Kn.l,Ar.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ye=new $t;$t.NAMES=ph;var wi=class extends We{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new wn,this.environmentIntensity=1,this.environmentRotation=new wn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},yn=new j,Vn=new j,Bo=new j,Gn=new j,Wi=new j,Xi=new j,_c=new j,zo=new j,ko=new j,Vo=new j,Go=new be,Ho=new be,Wo=new be,ei=class n{constructor(t=new j,e=new j,i=new j){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),yn.subVectors(t,e),s.cross(yn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){yn.subVectors(s,e),Vn.subVectors(i,e),Bo.subVectors(t,e);let a=yn.dot(yn),o=yn.dot(Vn),l=yn.dot(Bo),c=Vn.dot(Vn),f=Vn.dot(Bo),p=a*c-o*o;if(p===0)return r.set(0,0,0),null;let u=1/p,d=(c*l-o*f)*u,g=(a*f-o*l)*u;return r.set(1-d-g,g,d)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Gn)===null?!1:Gn.x>=0&&Gn.y>=0&&Gn.x+Gn.y<=1}static getInterpolation(t,e,i,s,r,a,o,l){return this.getBarycoord(t,e,i,s,Gn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Gn.x),l.addScaledVector(a,Gn.y),l.addScaledVector(o,Gn.z),l)}static getInterpolatedAttribute(t,e,i,s,r,a){return Go.setScalar(0),Ho.setScalar(0),Wo.setScalar(0),Go.fromBufferAttribute(t,e),Ho.fromBufferAttribute(t,i),Wo.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Go,r.x),a.addScaledVector(Ho,r.y),a.addScaledVector(Wo,r.z),a}static isFrontFacing(t,e,i,s){return yn.subVectors(i,e),Vn.subVectors(t,e),yn.cross(Vn).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return yn.subVectors(this.c,this.b),Vn.subVectors(this.a,this.b),yn.cross(Vn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,r){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,r=this.c,a,o;Wi.subVectors(s,i),Xi.subVectors(r,i),zo.subVectors(t,i);let l=Wi.dot(zo),c=Xi.dot(zo);if(l<=0&&c<=0)return e.copy(i);ko.subVectors(t,s);let f=Wi.dot(ko),p=Xi.dot(ko);if(f>=0&&p<=f)return e.copy(s);let u=l*p-f*c;if(u<=0&&l>=0&&f<=0)return a=l/(l-f),e.copy(i).addScaledVector(Wi,a);Vo.subVectors(t,r);let d=Wi.dot(Vo),g=Xi.dot(Vo);if(g>=0&&d<=g)return e.copy(r);let w=d*c-l*g;if(w<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(i).addScaledVector(Xi,o);let m=f*g-d*p;if(m<=0&&p-f>=0&&d-g>=0)return _c.subVectors(r,s),o=(p-f)/(p-f+(d-g)),e.copy(s).addScaledVector(_c,o);let h=1/(m+w+u);return a=w*h,o=u*h,e.copy(i).addScaledVector(Wi,a).addScaledVector(Xi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ni=class{constructor(t=new j(1/0,1/0,1/0),e=new j(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Mn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Mn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Mn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Mn):Mn.fromBufferAttribute(r,a),Mn.applyMatrix4(t.matrixWorld),this.expandByPoint(Mn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Er.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Er.copy(i.boundingBox)),Er.applyMatrix4(t.matrixWorld),this.union(Er)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Mn),Mn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ps),Cr.subVectors(this.max,Ps),qi.subVectors(t.a,Ps),Yi.subVectors(t.b,Ps),Zi.subVectors(t.c,Ps),Qn.subVectors(Yi,qi),jn.subVectors(Zi,Yi),xi.subVectors(qi,Zi);let e=[0,-Qn.z,Qn.y,0,-jn.z,jn.y,0,-xi.z,xi.y,Qn.z,0,-Qn.x,jn.z,0,-jn.x,xi.z,0,-xi.x,-Qn.y,Qn.x,0,-jn.y,jn.x,0,-xi.y,xi.x,0];return!Xo(e,qi,Yi,Zi,Cr)||(e=[1,0,0,0,1,0,0,0,1],!Xo(e,qi,Yi,Zi,Cr))?!1:(Rr.crossVectors(Qn,jn),e=[Rr.x,Rr.y,Rr.z],Xo(e,qi,Yi,Zi,Cr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Mn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Mn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Hn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Hn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Hn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Hn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Hn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Hn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Hn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Hn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Hn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Hn=[new j,new j,new j,new j,new j,new j,new j,new j],Mn=new j,Er=new ni,qi=new j,Yi=new j,Zi=new j,Qn=new j,jn=new j,xi=new j,Ps=new j,Cr=new j,Rr=new j,vi=new j;function Xo(n,t,e,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){vi.fromArray(n,r);let o=s.x*Math.abs(vi.x)+s.y*Math.abs(vi.y)+s.z*Math.abs(vi.z),l=t.dot(vi),c=e.dot(vi),f=i.dot(vi);if(Math.max(-Math.max(l,c,f),Math.min(l,c,f))>o)return!1}return!0}var Ne=new j,Pr=new ie,_u=0,Se=class extends In{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:_u++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=ch,this.updateRanges=[],this.gpuType=un,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Pr.fromBufferAttribute(this,e),Pr.applyMatrix3(t),this.setXY(e,Pr.x,Pr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ne.fromBufferAttribute(this,e),Ne.applyMatrix3(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ne.fromBufferAttribute(this,e),Ne.applyMatrix4(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ne.fromBufferAttribute(this,e),Ne.applyNormalMatrix(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ne.fromBufferAttribute(this,e),Ne.transformDirection(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Cs(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=je(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Cs(e,this.array)),e}setX(t,e){return this.normalized&&(e=je(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Cs(e,this.array)),e}setY(t,e){return this.normalized&&(e=je(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Cs(e,this.array)),e}setZ(t,e){return this.normalized&&(e=je(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Cs(e,this.array)),e}setW(t,e){return this.normalized&&(e=je(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=je(e,this.array),i=je(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=je(e,this.array),i=je(i,this.array),s=je(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=je(e,this.array),i=je(i,this.array),s=je(s,this.array),r=je(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}};var ks=class extends Se{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Vs=class extends Se{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var mn=class extends Se{constructor(t,e,i){super(new Float32Array(t),e,i)}},xu=new ni,Is=new j,qo=new j,qn=class{constructor(t=new j,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):xu.setFromPoints(t).getCenter(i);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Is.subVectors(t,this.center);let e=Is.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Is,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(qo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Is.copy(t.center).add(qo)),this.expandByPoint(Is.copy(t.center).sub(qo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},vu=0,pn=new oe,Yo=new We,Ji=new j,ln=new ni,Ls=new ni,Ve=new j,Fe=class n extends In{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:vu++}),this.uuid=ur(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(su(t)?Vs:ks)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Qt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return pn.makeRotationFromQuaternion(t),this.applyMatrix4(pn),this}rotateX(t){return pn.makeRotationX(t),this.applyMatrix4(pn),this}rotateY(t){return pn.makeRotationY(t),this.applyMatrix4(pn),this}rotateZ(t){return pn.makeRotationZ(t),this.applyMatrix4(pn),this}translate(t,e,i){return pn.makeTranslation(t,e,i),this.applyMatrix4(pn),this}scale(t,e,i){return pn.makeScale(t,e,i),this.applyMatrix4(pn),this}lookAt(t){return Yo.lookAt(t),Yo.updateMatrix(),this.applyMatrix4(Yo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ji).negate(),this.translate(Ji.x,Ji.y,Ji.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new mn(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Yt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ni);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Zt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new j(-1/0,-1/0,-1/0),new j(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];ln.setFromBufferAttribute(r),this.morphTargetsRelative?(Ve.addVectors(this.boundingBox.min,ln.min),this.boundingBox.expandByPoint(Ve),Ve.addVectors(this.boundingBox.max,ln.max),this.boundingBox.expandByPoint(Ve)):(this.boundingBox.expandByPoint(ln.min),this.boundingBox.expandByPoint(ln.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Zt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new qn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Zt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new j,1/0);return}if(t){let i=this.boundingSphere.center;if(ln.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Ls.setFromBufferAttribute(o),this.morphTargetsRelative?(Ve.addVectors(ln.min,Ls.min),ln.expandByPoint(Ve),Ve.addVectors(ln.max,Ls.max),ln.expandByPoint(Ve)):(ln.expandByPoint(Ls.min),ln.expandByPoint(Ls.max))}ln.getCenter(i);let s=0;for(let r=0,a=t.count;r<a;r++)Ve.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Ve));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,f=o.count;c<f;c++)Ve.fromBufferAttribute(o,c),l&&(Ji.fromBufferAttribute(t,c),Ve.add(Ji)),s=Math.max(s,i.distanceToSquared(Ve))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Zt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Zt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Se(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[];for(let v=0;v<i.count;v++)o[v]=new j,l[v]=new j;let c=new j,f=new j,p=new j,u=new ie,d=new ie,g=new ie,w=new j,m=new j;function h(v,L,F){c.fromBufferAttribute(i,v),f.fromBufferAttribute(i,L),p.fromBufferAttribute(i,F),u.fromBufferAttribute(r,v),d.fromBufferAttribute(r,L),g.fromBufferAttribute(r,F),f.sub(c),p.sub(c),d.sub(u),g.sub(u);let z=1/(d.x*g.y-g.x*d.y);isFinite(z)&&(w.copy(f).multiplyScalar(g.y).addScaledVector(p,-d.y).multiplyScalar(z),m.copy(p).multiplyScalar(d.x).addScaledVector(f,-g.x).multiplyScalar(z),o[v].add(w),o[L].add(w),o[F].add(w),l[v].add(m),l[L].add(m),l[F].add(m))}let C=this.groups;C.length===0&&(C=[{start:0,count:t.count}]);for(let v=0,L=C.length;v<L;++v){let F=C[v],z=F.start,q=F.count;for(let Z=z,k=z+q;Z<k;Z+=3)h(t.getX(Z+0),t.getX(Z+1),t.getX(Z+2))}let N=new j,T=new j,E=new j,I=new j;function B(v){E.fromBufferAttribute(s,v),I.copy(E);let L=o[v];N.copy(L),N.sub(E.multiplyScalar(E.dot(L))).normalize(),T.crossVectors(I,L);let z=T.dot(l[v])<0?-1:1;a.setXYZW(v,N.x,N.y,N.z,z)}for(let v=0,L=C.length;v<L;++v){let F=C[v],z=F.start,q=F.count;for(let Z=z,k=z+q;Z<k;Z+=3)B(t.getX(Z+0)),B(t.getX(Z+1)),B(t.getX(Z+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new Se(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let u=0,d=i.count;u<d;u++)i.setXYZ(u,0,0,0);let s=new j,r=new j,a=new j,o=new j,l=new j,c=new j,f=new j,p=new j;if(t)for(let u=0,d=t.count;u<d;u+=3){let g=t.getX(u+0),w=t.getX(u+1),m=t.getX(u+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,w),a.fromBufferAttribute(e,m),f.subVectors(a,r),p.subVectors(s,r),f.cross(p),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,w),c.fromBufferAttribute(i,m),o.add(f),l.add(f),c.add(f),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(w,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,d=e.count;u<d;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),f.subVectors(a,r),p.subVectors(s,r),f.cross(p),i.setXYZ(u+0,f.x,f.y,f.z),i.setXYZ(u+1,f.x,f.y,f.z),i.setXYZ(u+2,f.x,f.y,f.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ve.fromBufferAttribute(t,e),Ve.normalize(),t.setXYZ(e,Ve.x,Ve.y,Ve.z)}toNonIndexed(){function t(o,l){let c=o.array,f=o.itemSize,p=o.normalized,u=new c.constructor(l.length*f),d=0,g=0;for(let w=0,m=l.length;w<m;w++){o.isInterleavedBufferAttribute?d=l[w]*o.data.stride+o.offset:d=l[w]*f;for(let h=0;h<f;h++)u[g++]=c[d++]}return new Se(u,f,p)}if(this.index===null)return Yt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,i);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let f=0,p=c.length;f<p;f++){let u=c[f],d=t(u,i);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],f=[];for(let p=0,u=c.length;p<u;p++){let d=c[p];f.push(d.toJSON(t.data))}f.length>0&&(s[l]=f,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let c in s){let f=s[c];this.setAttribute(c,f.clone(e))}let r=t.morphAttributes;for(let c in r){let f=[],p=r[c];for(let u=0,d=p.length;u<d;u++)f.push(p[u].clone(e));this.morphAttributes[c]=f}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,f=a.length;c<f;c++){let p=a[c];this.addGroup(p.start,p.count,p.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Zo=new j,yu=new j,Mu=new Qt,Sn=class{constructor(t=new j(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=Zo.subVectors(i,e).cross(yu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let s=t.delta(Zo),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Mu.getNormalMatrix(t),s=this.coplanarPoint(Zo).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Su=0,Yn=class extends In{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Su++}),this.uuid=ur(),this.name="",this.type="Material",this.blending=ds,this.side=li,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=pl,this.blendDst=ml,this.blendEquation=Dn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $t(0,0,0),this.blendAlpha=0,this.depthFunc=ts,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=nh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Zr,this.stencilZFail=Zr,this.stencilZPass=Zr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Yt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Yt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new $t().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Sn().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new ie().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ie().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Wn=new j,Jo=new j,Ir=new j,Lr=new j,Gs=class{constructor(t=new j,e=new j(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Wn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Wn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Wn.copy(this.origin).addScaledVector(this.direction,e),Wn.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Jo.copy(t).add(e).multiplyScalar(.5),Ir.copy(e).sub(t).normalize(),Lr.copy(this.origin).sub(Jo);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Ir),o=Lr.dot(this.direction),l=-Lr.dot(Ir),c=Lr.lengthSq(),f=Math.abs(1-a*a),p,u,d,g;if(f>0)if(p=a*l-o,u=a*o-l,g=r*f,p>=0)if(u>=-g)if(u<=g){let w=1/f;p*=w,u*=w,d=p*(p+a*u+2*o)+u*(a*p+u+2*l)+c}else u=r,p=Math.max(0,-(a*u+o)),d=-p*p+u*(u+2*l)+c;else u=-r,p=Math.max(0,-(a*u+o)),d=-p*p+u*(u+2*l)+c;else u<=-g?(p=Math.max(0,-(-a*r+o)),u=p>0?-r:Math.min(Math.max(-r,-l),r),d=-p*p+u*(u+2*l)+c):u<=g?(p=0,u=Math.min(Math.max(-r,-l),r),d=u*(u+2*l)+c):(p=Math.max(0,-(a*r+o)),u=p>0?r:Math.min(Math.max(-r,-l),r),d=-p*p+u*(u+2*l)+c);else u=a>0?-r:r,p=Math.max(0,-(a*u+o)),d=-p*p+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,p),s&&s.copy(Jo).addScaledVector(Ir,u),d}intersectSphere(t,e){if(t.radius<0)return null;Wn.subVectors(t.center,this.origin);let i=Wn.dot(this.direction),s=Wn.dot(Wn)-i*i,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,a,o,l,c=1/this.direction.x,f=1/this.direction.y,p=1/this.direction.z,u=this.origin;return c>=0?(i=(t.min.x-u.x)*c,s=(t.max.x-u.x)*c):(i=(t.max.x-u.x)*c,s=(t.min.x-u.x)*c),f>=0?(r=(t.min.y-u.y)*f,a=(t.max.y-u.y)*f):(r=(t.max.y-u.y)*f,a=(t.min.y-u.y)*f),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),p>=0?(o=(t.min.z-u.z)*p,l=(t.max.z-u.z)*p):(o=(t.max.z-u.z)*p,l=(t.min.z-u.z)*p),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Wn)!==null}intersectTriangle(t,e,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,f=o.z,p=t.x-a.x,u=t.y-a.y,d=t.z-a.z,g=e.x-a.x,w=e.y-a.y,m=e.z-a.z,h=i.x-a.x,C=i.y-a.y,N=i.z-a.z,T=Math.abs(l),E=Math.abs(c),I=Math.abs(f),B,v,L,F,z,q,Z,k,Y,y,_,M;if(T>=E&&T>=I?(L=l,q=p,Y=g,M=h,l>=0?(B=c,v=f,F=u,z=d,Z=w,k=m,y=C,_=N):(B=f,v=c,F=d,z=u,Z=m,k=w,y=N,_=C)):E>=I?(L=c,q=u,Y=w,M=C,c>=0?(B=f,v=l,F=d,z=p,Z=m,k=g,y=N,_=h):(B=l,v=f,F=p,z=d,Z=g,k=m,y=h,_=N)):(L=f,q=d,Y=m,M=N,f>=0?(B=l,v=c,F=p,z=u,Z=g,k=w,y=h,_=C):(B=c,v=l,F=u,z=p,Z=w,k=g,y=C,_=h)),L===0)return null;let b=B/L,A=v/L,R=1/L,W=F-b*q,lt=z-A*q,gt=Z-b*Y,ft=k-A*Y,It=y-b*M,J=_-A*M,it=It*ft-J*gt,Tt=W*J-lt*It,Bt=gt*lt-ft*W;if(s){if(it<0||Tt<0||Bt<0)return null}else if((it<0||Tt<0||Bt<0)&&(it>0||Tt>0||Bt>0))return null;let Et=it+Tt+Bt;if(Et===0)return null;let Jt=R*(it*q+Tt*Y+Bt*M);return(Et>0?Jt<0:Jt>0)?null:this.at(Jt/Et,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Hs=class extends Yn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $t(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=Ea,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},xc=new oe,yi=new Gs,Nr=new qn,vc=new j,Dr=new j,Ur=new j,Fr=new j,$o=new j,Or=new j,yc=new j,Br=new j,De=class extends We{constructor(t=new Fe,e=new Hs){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Or.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let f=o[l],p=r[l];f!==0&&($o.fromBufferAttribute(p,t),a?Or.addScaledVector($o,f):Or.addScaledVector($o.sub(e),f))}e.add(Or)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Nr.copy(i.boundingSphere),Nr.applyMatrix4(r),yi.copy(t.ray).recast(t.near),!(Nr.containsPoint(yi.origin)===!1&&(yi.intersectSphere(Nr,vc)===null||yi.origin.distanceToSquared(vc)>(t.far-t.near)**2))&&(xc.copy(r).invert(),yi.copy(t.ray).applyMatrix4(xc),!(i.boundingBox!==null&&yi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,yi)))}_computeIntersections(t,e,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,f=r.attributes.uv1,p=r.attributes.normal,u=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,w=u.length;g<w;g++){let m=u[g],h=a[m.materialIndex],C=Math.max(m.start,d.start),N=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let T=C,E=N;T<E;T+=3){let I=o.getX(T),B=o.getX(T+1),v=o.getX(T+2);s=zr(this,h,t,i,c,f,p,I,B,v),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),w=Math.min(o.count,d.start+d.count);for(let m=g,h=w;m<h;m+=3){let C=o.getX(m),N=o.getX(m+1),T=o.getX(m+2);s=zr(this,a,t,i,c,f,p,C,N,T),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,w=u.length;g<w;g++){let m=u[g],h=a[m.materialIndex],C=Math.max(m.start,d.start),N=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let T=C,E=N;T<E;T+=3){let I=T,B=T+1,v=T+2;s=zr(this,h,t,i,c,f,p,I,B,v),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),w=Math.min(l.count,d.start+d.count);for(let m=g,h=w;m<h;m+=3){let C=m,N=m+1,T=m+2;s=zr(this,a,t,i,c,f,p,C,N,T),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function bu(n,t,e,i,s,r,a,o){let l;if(t.side===$e?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,t.side===li,o),l===null)return null;Br.copy(o),Br.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Br);return c<e.near||c>e.far?null:{distance:c,point:Br.clone(),object:n}}function zr(n,t,e,i,s,r,a,o,l,c){n.getVertexPosition(o,Dr),n.getVertexPosition(l,Ur),n.getVertexPosition(c,Fr);let f=bu(n,t,e,i,Dr,Ur,Fr,yc);if(f){let p=new j;ei.getBarycoord(yc,Dr,Ur,Fr,p),s&&(f.uv=ei.getInterpolatedAttribute(s,o,l,c,p,new ie)),r&&(f.uv1=ei.getInterpolatedAttribute(r,o,l,c,p,new ie)),a&&(f.normal=ei.getInterpolatedAttribute(a,o,l,c,p,new j),f.normal.dot(i.direction)>0&&f.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new j,materialIndex:0};ei.getNormal(Dr,Ur,Fr,u.normal),f.face=u,f.barycoord=p}return f}var rs=class extends en{constructor(t=null,e=1,i=1,s,r,a,o,l,c=Ce,f=Ce,p,u){super(null,a,o,l,c,f,s,r,p,u),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ii=class extends Se{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}};var Mi=new qn,wu=new ie(.5,.5),kr=new j,as=class{constructor(t=new Sn,e=new Sn,i=new Sn,s=new Sn,r=new Sn,a=new Sn){this.planes=[t,e,i,s,r,a]}set(t,e,i,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=bn,i=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],f=r[4],p=r[5],u=r[6],d=r[7],g=r[8],w=r[9],m=r[10],h=r[11],C=r[12],N=r[13],T=r[14],E=r[15];if(s[0].setComponents(c-a,d-f,h-g,E-C).normalize(),s[1].setComponents(c+a,d+f,h+g,E+C).normalize(),s[2].setComponents(c+o,d+p,h+w,E+N).normalize(),s[3].setComponents(c-o,d-p,h-w,E-N).normalize(),i)s[4].setComponents(l,u,m,T).normalize(),s[5].setComponents(c-l,d-u,h-m,E-T).normalize();else if(s[4].setComponents(c-l,d-u,h-m,E-T).normalize(),e===bn)s[5].setComponents(c+l,d+u,h+m,E+T).normalize();else if(e===es)s[5].setComponents(l,u,m,T).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Mi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Mi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Mi)}intersectsSprite(t){Mi.center.set(0,0,0);let e=wu.distanceTo(t.center);return Mi.radius=.7071067811865476+e,Mi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Mi)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(kr.x=s.normal.x>0?t.max.x:t.min.x,kr.y=s.normal.y>0?t.max.y:t.min.y,kr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(kr)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ca=class extends Yn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new $t(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Mc=new oe,il=new Gs,Vr=new qn,Gr=new j,os=class extends We{constructor(t=new Fe,e=new ca){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Vr.copy(i.boundingSphere),Vr.applyMatrix4(s),Vr.radius+=r,t.ray.intersectsSphere(Vr)===!1)return;Mc.copy(s).invert(),il.copy(t.ray).applyMatrix4(Mc);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,p=i.attributes.position;if(c!==null){let u=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let g=u,w=d;g<w;g++){let m=c.getX(g);Gr.fromBufferAttribute(p,m),Sc(Gr,m,l,s,t,e,this)}}else{let u=Math.max(0,a.start),d=Math.min(p.count,a.start+a.count);for(let g=u,w=d;g<w;g++)Gr.fromBufferAttribute(p,g),Sc(Gr,g,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Sc(n,t,e,i,s,r,a){let o=il.distanceSqToPoint(n);if(o<e){let l=new j;il.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Ws=class extends en{constructor(t=[],e=ci,i,s,r,a,o,l,c,f){super(t,e,i,s,r,a,o,l,c,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var Ln=class extends en{constructor(t,e,i=An,s,r,a,o=Ce,l=Ce,c,f=Pn,p=1){if(f!==Pn&&f!==ui)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:p};super(u,s,r,a,o,l,f,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new is(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},ha=class extends Ln{constructor(t,e=An,i=ci,s,r,a=Ce,o=Ce,l,c=Pn){let f={width:t,height:t,depth:1},p=[f,f,f,f,f,f];super(t,t,e,i,s,r,a,o,l,c),this.image=p,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Xs=class extends en{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},ls=class n extends Fe{constructor(t=1,e=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],f=[],p=[],u=0,d=0;g("z","y","x",-1,-1,i,e,t,a,r,0),g("z","y","x",1,-1,i,e,-t,a,r,1),g("x","z","y",1,1,t,i,e,s,a,2),g("x","z","y",1,-1,t,i,-e,s,a,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new mn(c,3)),this.setAttribute("normal",new mn(f,3)),this.setAttribute("uv",new mn(p,2));function g(w,m,h,C,N,T,E,I,B,v,L){let F=T/B,z=E/v,q=T/2,Z=E/2,k=I/2,Y=B+1,y=v+1,_=0,M=0,b=new j;for(let A=0;A<y;A++){let R=A*z-Z;for(let W=0;W<Y;W++){let lt=W*F-q;b[w]=lt*C,b[m]=R*N,b[h]=k,c.push(b.x,b.y,b.z),b[w]=0,b[m]=0,b[h]=I>0?1:-1,f.push(b.x,b.y,b.z),p.push(W/B),p.push(1-A/v),_+=1}}for(let A=0;A<v;A++)for(let R=0;R<B;R++){let W=u+R+Y*A,lt=u+R+Y*(A+1),gt=u+(R+1)+Y*(A+1),ft=u+(R+1)+Y*A;l.push(W,lt,ft),l.push(lt,gt,ft),M+=6}o.addGroup(d,M,L),d+=M,u+=_}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Tu(n,t,e=2){let i=t&&t.length,s=i?t[0]*e:n.length,r=mh(n,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=Pu(n,t,r,e)),n.length>80*e){o=n[0],l=n[1];let f=o,p=l;for(let u=e;u<s;u+=e){let d=n[u],g=n[u+1];d<o&&(o=d),g<l&&(l=g),d>f&&(f=d),g>p&&(p=g)}c=Math.max(f-o,p-l),c=c!==0?32767/c:0}return qs(r,a,e,o,l,c,0),a}function mh(n,t,e,i,s){let r;if(s===Vu(n,t,e,i)>0)for(let a=t;a<e;a+=i)r=bc(a/i|0,n[a],n[a+1],r);else for(let a=e-i;a>=t;a-=i)r=bc(a/i|0,n[a],n[a+1],r);return r&&cs(r,r.next)&&(Zs(r),r=r.next),r}function Ti(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(cs(e,e.next)||Ee(e.prev,e,e.next)===0)){if(Zs(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function qs(n,t,e,i,s,r,a){if(!n)return;!a&&r&&Uu(n,i,s,r);let o=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?Eu(n,i,s,r):Au(n)){t.push(l.i,n.i,c.i),Zs(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=Cu(Ti(n),t),qs(n,t,e,i,s,r,2)):a===2&&Ru(n,t,e,i,s,r):qs(Ti(n),t,e,i,s,r,1);break}}}function Au(n){let t=n.prev,e=n,i=n.next;if(Ee(t,e,i)>=0)return!1;let s=t.x,r=e.x,a=i.x,o=t.y,l=e.y,c=i.y,f=Math.min(s,r,a),p=Math.min(o,l,c),u=Math.max(s,r,a),d=Math.max(o,l,c),g=i.next;for(;g!==t;){if(g.x>=f&&g.x<=u&&g.y>=p&&g.y<=d&&Ns(s,o,r,l,a,c,g.x,g.y)&&Ee(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Eu(n,t,e,i){let s=n.prev,r=n,a=n.next;if(Ee(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,f=s.y,p=r.y,u=a.y,d=Math.min(o,l,c),g=Math.min(f,p,u),w=Math.max(o,l,c),m=Math.max(f,p,u),h=sl(d,g,t,e,i),C=sl(w,m,t,e,i),N=n.prevZ,T=n.nextZ;for(;N&&N.z>=h&&T&&T.z<=C;){if(N.x>=d&&N.x<=w&&N.y>=g&&N.y<=m&&N!==s&&N!==a&&Ns(o,f,l,p,c,u,N.x,N.y)&&Ee(N.prev,N,N.next)>=0||(N=N.prevZ,T.x>=d&&T.x<=w&&T.y>=g&&T.y<=m&&T!==s&&T!==a&&Ns(o,f,l,p,c,u,T.x,T.y)&&Ee(T.prev,T,T.next)>=0))return!1;T=T.nextZ}for(;N&&N.z>=h;){if(N.x>=d&&N.x<=w&&N.y>=g&&N.y<=m&&N!==s&&N!==a&&Ns(o,f,l,p,c,u,N.x,N.y)&&Ee(N.prev,N,N.next)>=0)return!1;N=N.prevZ}for(;T&&T.z<=C;){if(T.x>=d&&T.x<=w&&T.y>=g&&T.y<=m&&T!==s&&T!==a&&Ns(o,f,l,p,c,u,T.x,T.y)&&Ee(T.prev,T,T.next)>=0)return!1;T=T.nextZ}return!0}function Cu(n,t){let e=n;do{let i=e.prev,s=e.next.next;!cs(i,s)&&_h(i,e,e.next,s)&&Ys(i,s)&&Ys(s,i)&&(t.push(i.i,e.i,s.i),Zs(e),Zs(e.next),e=n=s),e=e.next}while(e!==n);return Ti(e)}function Ru(n,t,e,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Bu(a,o)){let l=xh(a,o);a=Ti(a,a.next),l=Ti(l,l.next),qs(a,t,e,i,s,r,0),qs(l,t,e,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function Pu(n,t,e,i){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*i,l=r<a-1?t[r+1]*i:n.length,c=mh(n,o,l,i,!1);c===c.next&&(c.steiner=!0),s.push(Ou(c))}s.sort(Iu);for(let r=0;r<s.length;r++)e=Lu(s[r],e);return e}function Iu(n,t){let e=n.x-t.x;if(e===0&&(e=n.y-t.y,e===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=i-s}return e}function Lu(n,t){let e=Nu(n,t);if(!e)return t;let i=xh(e,n);return Ti(i,i.next),Ti(e,e.next)}function Nu(n,t){let e=t,i=n.x,s=n.y,r=-1/0,a;if(cs(n,e))return e;do{if(cs(n,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let p=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(p<=i&&p>r&&(r=p,a=e.x<e.next.x?e:e.next,p===i))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,f=1/0;e=a;do{if(i>=e.x&&e.x>=l&&i!==e.x&&gh(s<c?i:r,s,l,c,s<c?r:i,s,e.x,e.y)){let p=Math.abs(s-e.y)/(i-e.x);Ys(e,n)&&(p<f||p===f&&(e.x>a.x||e.x===a.x&&Du(a,e)))&&(a=e,f=p)}e=e.next}while(e!==o);return a}function Du(n,t){return Ee(n.prev,n,t.prev)<0&&Ee(t.next,n,n.next)<0}function Uu(n,t,e,i){let s=n;do s.z===0&&(s.z=sl(s.x,s.y,t,e,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,Fu(s)}function Fu(n){let t,e=1;do{let i=n,s;n=null;let r=null;for(t=0;i;){t++;let a=i,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,e*=2}while(t>1);return n}function sl(n,t,e,i,s){return n=(n-e)*s|0,t=(t-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function Ou(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function gh(n,t,e,i,s,r,a,o){return(s-a)*(t-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(i-o)}function Ns(n,t,e,i,s,r,a,o){return!(n===a&&t===o)&&gh(n,t,e,i,s,r,a,o)}function Bu(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!zu(n,t)&&(Ys(n,t)&&Ys(t,n)&&ku(n,t)&&(Ee(n.prev,n,t.prev)||Ee(n,t.prev,t))||cs(n,t)&&Ee(n.prev,n,n.next)>0&&Ee(t.prev,t,t.next)>0)}function Ee(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function cs(n,t){return n.x===t.x&&n.y===t.y}function _h(n,t,e,i){let s=Wr(Ee(n,t,e)),r=Wr(Ee(n,t,i)),a=Wr(Ee(e,i,n)),o=Wr(Ee(e,i,t));return!!(s!==r&&a!==o||s===0&&Hr(n,e,t)||r===0&&Hr(n,i,t)||a===0&&Hr(e,n,i)||o===0&&Hr(e,t,i))}function Hr(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function Wr(n){return n>0?1:n<0?-1:0}function zu(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&_h(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function Ys(n,t){return Ee(n.prev,n,n.next)<0?Ee(n,t,n.next)>=0&&Ee(n,n.prev,t)>=0:Ee(n,t,n.prev)<0||Ee(n,n.next,t)<0}function ku(n,t){let e=n,i=!1,s=(n.x+t.x)/2,r=(n.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function xh(n,t){let e=rl(n.i,n.x,n.y),i=rl(t.i,t.x,t.y),s=n.next,r=t.prev;return n.next=t,t.prev=n,e.next=s,s.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function bc(n,t,e,i){let s=rl(n,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Zs(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function rl(n,t,e){return{i:n,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Vu(n,t,e,i){let s=0;for(let r=t,a=e-i;r<e;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var al=class{static triangulate(t,e,i=2){return Tu(t,e,i)}},hs=class n{static area(t){let e=t.length,i=0;for(let s=e-1,r=0;r<e;s=r++)i+=t[s].x*t[r].y-t[r].x*t[s].y;return i*.5}static isClockWise(t){return n.area(t)<0}static triangulateShape(t,e){let i=[],s=[],r=[];wc(t),Tc(i,t);let a=t.length;e.forEach(wc);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,Tc(i,e[l]);let o=al.triangulate(i,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function wc(n){let t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function Tc(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}var Js=class n extends Fe{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(s),c=o+1,f=l+1,p=t/o,u=e/l,d=[],g=[],w=[],m=[];for(let h=0;h<f;h++){let C=h*u-a;for(let N=0;N<c;N++){let T=N*p-r;g.push(T,-C,0),w.push(0,0,1),m.push(N/o),m.push(1-h/l)}}for(let h=0;h<l;h++)for(let C=0;C<o;C++){let N=C+c*h,T=C+c*(h+1),E=C+1+c*(h+1),I=C+1+c*h;d.push(N,T,I),d.push(T,E,I)}this.setIndex(d),this.setAttribute("position",new mn(g,3)),this.setAttribute("normal",new mn(w,3)),this.setAttribute("uv",new mn(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new n(t.width,t.height,t.widthSegments,t.heightSegments)}};function Li(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];if(Ac(s))s.isRenderTargetTexture?(Yt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(Ac(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][i]=r}else t[e][i]=s.slice();else t[e][i]=s}}return t}function Ze(n){let t={};for(let e=0;e<n.length;e++){let i=Li(n[e]);for(let s in i)t[s]=i[s]}return t}function Ac(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Gu(n){let t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Ll(n){let t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ae.workingColorSpace}var vh={clone:Li,merge:Ze},Hu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Wu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ue=class extends Yn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Hu,this.fragmentShader=Wu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Li(t.uniforms),this.uniformsGroups=Gu(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let s=t.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=e[s.value]||null;break;case"c":this.uniforms[i].value=new $t().setHex(s.value);break;case"v2":this.uniforms[i].value=new ie().fromArray(s.value);break;case"v3":this.uniforms[i].value=new j().fromArray(s.value);break;case"v4":this.uniforms[i].value=new be().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Qt().fromArray(s.value);break;case"m4":this.uniforms[i].value=new oe().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ua=class extends Ue{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var $s=class extends Yn{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new $t(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new $t(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=po,this.normalScale=new ie(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=Ea,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},us=class extends Yn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=th,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},fa=class extends Yn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function $i(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function Ko(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var si=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=e[++i],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break n}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},da=class extends si{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:tl,endingEnd:tl}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case el:r=t,o=2*e-i;break;case nl:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case el:a=t,l=2*i-e;break;case nl:a=1,l=i+s[1]-s[0];break;default:a=t-1,l=e}let c=(i-e)*.5,f=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-i),this._offsetPrev=r*f,this._offsetNext=a*f}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,f=this._offsetPrev,p=this._offsetNext,u=this._weightPrev,d=this._weightNext,g=(i-e)/(s-e),w=g*g,m=w*g,h=-u*m+2*u*w-u*g,C=(1+u)*m+(-1.5-2*u)*w+(-.5+u)*g+1,N=(-1-d)*m+(1.5+d)*w+.5*g,T=d*m-d*w;for(let E=0;E!==o;++E)r[E]=h*a[f+E]+C*a[c+E]+N*a[l+E]+T*a[p+E];return r}},pa=class extends si{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,f=(i-e)/(s-e),p=1-f;for(let u=0;u!==o;++u)r[u]=a[c+u]*p+a[l+u]*f;return r}},ma=class extends si{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},ga=class extends si{interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,f=this.inTangents,p=this.outTangents;if(!f||!p){let g=(i-e)/(s-e),w=1-g;for(let m=0;m!==o;++m)r[m]=a[c+m]*w+a[l+m]*g;return r}let u=o*2,d=t-1;for(let g=0;g!==o;++g){let w=a[c+g],m=a[l+g],h=d*u+g*2,C=p[h],N=p[h+1],T=t*u+g*2,E=f[T],I=f[T+1],B=qu(i,e,C,E,s);r[g]=yh(B,w,N,I,m)}return r}};function yh(n,t,e,i,s){let r=1-n;return r*r*r*t+3*r*r*n*e+3*r*n*n*i+n*n*n*s}function Xu(n,t,e,i,s){let r=1-n;return 3*r*r*(e-t)+6*r*n*(i-e)+3*n*n*(s-i)}function qu(n,t,e,i,s){let r=(n-t)/(s-t);for(let a=0;a<8;a++){let o=yh(r,t,e,i,s)-n;if(Math.abs(o)<1e-10)break;let l=Xu(r,t,e,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var hn=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=$i(e,this.TimeBufferType),this.values=$i(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:$i(t.times,Array),values:$i(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s),Ko(t.settings)&&(i.settings={inTangents:$i(t.settings.inTangents,Array),outTangents:$i(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new ma(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new pa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new da(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new ga(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Ds:e=this.InterpolantFactoryMethodDiscrete;break;case sa:e=this.InterpolantFactoryMethodLinear;break;case Yr:e=this.InterpolantFactoryMethodSmooth;break;case jo:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Yt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ds;case this.InterpolantFactoryMethodLinear:return sa;case this.InterpolantFactoryMethodSmooth:return Yr;case this.InterpolantFactoryMethodBezier:return jo}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t;Ko(this.settings)&&(Ec(this.settings.inTangents,t),Ec(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Zt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(Zt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){Zt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Zt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&ru(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Zt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Yr,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],f=t[o+1];if(c!==f&&(o!==1||c!==t[0]))if(s)l=!0;else{let p=o*i,u=p-i,d=p+i;for(let g=0;g!==i;++g){let w=e[p+g];if(w!==e[u+g]||w!==e[d+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let p=o*i,u=a*i;for(let d=0;d!==i;++d)e[u+d]=e[p+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,Ko(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Ec(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]*=t}hn.prototype.ValueTypeName="";hn.prototype.TimeBufferType=Float32Array;hn.prototype.ValueBufferType=Float32Array;hn.prototype.DefaultInterpolation=sa;var ri=class extends hn{constructor(t,e,i){super(t,e,i)}};ri.prototype.ValueTypeName="bool";ri.prototype.ValueBufferType=Array;ri.prototype.DefaultInterpolation=Ds;ri.prototype.InterpolantFactoryMethodLinear=void 0;ri.prototype.InterpolantFactoryMethodSmooth=void 0;var _a=class extends hn{constructor(t,e,i,s){super(t,e,i,s)}};_a.prototype.ValueTypeName="color";var xa=class extends hn{constructor(t,e,i,s){super(t,e,i,s)}};xa.prototype.ValueTypeName="number";var va=class extends si{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(s-e),c=t*o;for(let f=c+o;c!==f;c+=4)gn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ks=class extends hn{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new va(this.times,this.values,this.getValueSize(),t)}};Ks.prototype.ValueTypeName="quaternion";Ks.prototype.InterpolantFactoryMethodSmooth=void 0;var ai=class extends hn{constructor(t,e,i){super(t,e,i)}};ai.prototype.ValueTypeName="string";ai.prototype.ValueBufferType=Array;ai.prototype.DefaultInterpolation=Ds;ai.prototype.InterpolantFactoryMethodLinear=void 0;ai.prototype.InterpolantFactoryMethodSmooth=void 0;var ya=class extends hn{constructor(t,e,i,s){super(t,e,i,s)}};ya.prototype.ValueTypeName="vector";var Ma=class{constructor(t,e,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(f){o++,r===!1&&s.onStart!==void 0&&s.onStart(f,a,o),r=!0},this.itemEnd=function(f){a++,s.onProgress!==void 0&&s.onProgress(f,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(f){s.onError!==void 0&&s.onError(f)},this.resolveURL=function(f){return f=f.normalize("NFC"),l?l(f):f},this.setURLModifier=function(f){return l=f,this},this.addHandler=function(f,p){return c.push(f,p),this},this.removeHandler=function(f){let p=c.indexOf(f);return p!==-1&&c.splice(p,2),this},this.getHandler=function(f){for(let p=0,u=c.length;p<u;p+=2){let d=c[p],g=c[p+1];if(d.global&&(d.lastIndex=0),d.test(f))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Mh=new Ma,Sa=class{constructor(t){this.manager=t!==void 0?t:Mh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Sa.DEFAULT_MATERIAL_NAME="__DEFAULT";var Qs=class extends We{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new $t(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},js=class extends Qs{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(We.DEFAULT_UP),this.updateMatrix(),this.groundColor=new $t(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Qo=new oe,Cc=new j,Rc=new j,ba=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ie(512,512),this.mapType=sn,this.map=null,this.mapPass=null,this.matrix=new oe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new as,this._frameExtents=new ie(1,1),this._viewportCount=1,this._viewports=[new be(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Cc.setFromMatrixPosition(t.matrixWorld),e.position.copy(Cc),Rc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Rc),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,s){Qo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(Qo,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===es||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Qo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Xr=new j,qr=new gn,Cn=new j,Ai=class extends We{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new oe,this.projectionMatrix=new oe,this.projectionMatrixInverse=new oe,this.coordinateSystem=bn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Xr,qr,Cn),Cn.x===1&&Cn.y===1&&Cn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Xr,qr,Cn.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(Xr,qr,Cn),Cn.x===1&&Cn.y===1&&Cn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Xr,qr,Cn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},ti=new j,Pc=new ie,Ic=new ie,tn=class extends Ai{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ra*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Po*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ra*2*Math.atan(Math.tan(Po*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){ti.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ti.x,ti.y).multiplyScalar(-t/ti.z),ti.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ti.x,ti.y).multiplyScalar(-t/ti.z)}getViewSize(t,e){return this.getViewBounds(t,Pc,Ic),e.subVectors(Ic,Pc)}setViewOffset(t,e,i,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Po*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var oi=class extends Ai{constructor(t=-1,e=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-t,a=i+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=f*this.view.offsetY,l=o-f*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},ol=class extends ba{constructor(){super(new oi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},tr=class extends Qs{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(We.DEFAULT_UP),this.updateMatrix(),this.target=new We,this.shadow=new ol}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Ei=class extends Fe{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Ki=-90,Qi=1,wa=class extends We{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new tn(Ki,Qi,t,e);s.layers=this.layers,this.add(s);let r=new tn(Ki,Qi,t,e);r.layers=this.layers,this.add(r);let a=new tn(Ki,Qi,t,e);a.layers=this.layers,this.add(a);let o=new tn(Ki,Qi,t,e);o.layers=this.layers,this.add(o);let l=new tn(Ki,Qi,t,e);l.layers=this.layers,this.add(l);let c=new tn(Ki,Qi,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===bn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===es)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,f]=this.children,p=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let w=i.texture.generateMipmaps;i.texture.generateMipmaps=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.generateMipmaps=w,t.setRenderTarget(i,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,f),t.setRenderTarget(p,u,d),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},Ta=class extends tn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var Nl="\\[\\]\\.:\\/",Yu=new RegExp("["+Nl+"]","g"),Dl="[^"+Nl+"]",Zu="[^"+Nl.replace("\\.","")+"]",Ju=/((?:WC+[\/:])*)/.source.replace("WC",Dl),$u=/(WCOD+)?/.source.replace("WCOD",Zu),Ku=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Dl),Qu=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Dl),ju=new RegExp("^"+Ju+$u+Ku+Qu+"$"),tf=["material","materials","bones","map"],ll=class{constructor(t,e,i){let s=i||Te.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Te=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Yu,"")}static parseTrackName(t){let e=ju.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);tf.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Yt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){Zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Zt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Zt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let f=0;f<t.length;f++)if(t[f].name===c){c=f;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Zt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Zt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){Zt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;Zt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Te.Composite=ll;Te.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Te.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Te.prototype.GetterByBindingType=[Te.prototype._getValue_direct,Te.prototype._getValue_array,Te.prototype._getValue_arrayElement,Te.prototype._getValue_toArray];Te.prototype.SetterByBindingTypeAndVersioning=[[Te.prototype._setValue_direct,Te.prototype._setValue_direct_setNeedsUpdate,Te.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_array,Te.prototype._setValue_array_setNeedsUpdate,Te.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_arrayElement,Te.prototype._setValue_arrayElement_setNeedsUpdate,Te.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_fromArray,Te.prototype._setValue_fromArray_setNeedsUpdate,Te.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var tg=new Float32Array(1);var kl=class kl{constructor(t,e,i,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=s,this}};kl.prototype.isMatrix2=!0;var cl=kl;function Ul(n,t,e,i){let s=ef(i);switch(e){case Cl:return n*t;case Pl:return n*t/s.components*s.byteLength;case Da:return n*t/s.components*s.byteLength;case fi:return n*t*2/s.components*s.byteLength;case Ua:return n*t*2/s.components*s.byteLength;case Rl:return n*t*3/s.components*s.byteLength;case rn:return n*t*4/s.components*s.byteLength;case Fa:return n*t*4/s.components*s.byteLength;case sr:case rr:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case ar:case or:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ba:case ka:return Math.max(n,16)*Math.max(t,8)/4;case Oa:case za:return Math.max(n,8)*Math.max(t,8)/2;case Va:case Ga:case Wa:case Xa:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Ha:case lr:case qa:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ya:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Za:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Ja:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case $a:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Ka:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case Qa:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case ja:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case to:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case eo:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case no:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case io:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case so:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case ro:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case ao:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case oo:case lo:case co:return Math.ceil(n/4)*Math.ceil(t/4)*16;case ho:case uo:return Math.ceil(n/4)*Math.ceil(t/4)*8;case cr:case fo:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function ef(n){switch(n){case sn:case wl:return{byteLength:1,components:1};case ps:case Tl:case fn:return{byteLength:2,components:1};case La:case Na:return{byteLength:2,components:4};case An:case Ia:case un:return{byteLength:4,components:1};case Al:case El:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Yt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function Hh(){let n=null,t=!1,e=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&n!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function sf(n){let t=new WeakMap;function e(o,l){let c=o.array,f=o.usage,p=c.byteLength,u=n.createBuffer();n.bindBuffer(l,u),n.bufferData(l,c,f),o.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:p}}function i(o,l,c){let f=l.array,p=l.updateRanges;if(n.bindBuffer(c,o),p.length===0)n.bufferSubData(c,0,f);else{p.sort((d,g)=>d.start-g.start);let u=0;for(let d=1;d<p.length;d++){let g=p[u],w=p[d];w.start<=g.start+g.count+1?g.count=Math.max(g.count,w.start+w.count-g.start):(++u,p[u]=w)}p.length=u+1;for(let d=0,g=p.length;d<g;d++){let w=p[d];n.bufferSubData(c,w.start*f.BYTES_PER_ELEMENT,f,w.start,w.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(n.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let f=t.get(o);(!f||f.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var rf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,af=`#ifdef USE_ALPHAHASH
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
#endif`,of=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,lf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,cf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,hf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,uf=`#ifdef USE_AOMAP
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
#endif`,ff=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,df=`#ifdef USE_BATCHING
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
#endif`,pf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,mf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,gf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,_f=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,xf=`#ifdef USE_IRIDESCENCE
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
#endif`,vf=`#ifdef USE_BUMPMAP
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
#endif`,yf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Mf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Sf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,bf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,wf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Tf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Af=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Ef=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Cf=`#define PI 3.141592653589793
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
} // validated`,Rf=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Pf=`vec3 transformedNormal = objectNormal;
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
#endif`,If=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Lf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Nf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Df=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Uf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ff=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Of=`#ifdef USE_ENVMAP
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
#endif`,Bf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,zf=`#ifdef USE_ENVMAP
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
#endif`,kf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Vf=`#ifdef USE_ENVMAP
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
#endif`,Gf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Hf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Wf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Xf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,qf=`#ifdef USE_GRADIENTMAP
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
}`,Yf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Zf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Jf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,$f=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Kf=`#ifdef USE_ENVMAP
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
#endif`,Qf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,jf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,td=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ed=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,nd=`PhysicalMaterial material;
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
#endif`,id=`uniform sampler2D dfgLUT;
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
}`,sd=`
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
#endif`,rd=`#if defined( RE_IndirectDiffuse )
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
#endif`,ad=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,od=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,ld=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,cd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,hd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ud=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,fd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,dd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,pd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,md=`#if defined( USE_POINTS_UV )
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
#endif`,gd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,_d=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,xd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,vd=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,yd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Md=`#ifdef USE_MORPHTARGETS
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
#endif`,Sd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,wd=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Td=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ad=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ed=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Cd=`#ifdef USE_NORMALMAP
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
#endif`,Rd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Pd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Id=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ld=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Nd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Dd=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Ud=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Fd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Od=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Bd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,zd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,kd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Vd=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Gd=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Hd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Wd=`float getShadowMask() {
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
}`,Xd=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,qd=`#ifdef USE_SKINNING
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
#endif`,Yd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Zd=`#ifdef USE_SKINNING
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
#endif`,Jd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,$d=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Kd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Qd=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,jd=`#ifdef USE_TRANSMISSION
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
#endif`,tp=`#ifdef USE_TRANSMISSION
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
#endif`,ep=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,np=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ip=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,sp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,rp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ap=`uniform sampler2D t2D;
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
}`,op=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,lp=`#ifdef ENVMAP_TYPE_CUBE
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
}`,cp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,up=`#include <common>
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
}`,fp=`#if DEPTH_PACKING == 3200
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
}`,dp=`#define DISTANCE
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
}`,pp=`#define DISTANCE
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
}`,mp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,gp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_p=`uniform float scale;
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
}`,xp=`uniform vec3 diffuse;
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
}`,vp=`#include <common>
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
}`,yp=`uniform vec3 diffuse;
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
}`,Mp=`#define LAMBERT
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
}`,Sp=`#define LAMBERT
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
}`,bp=`#define MATCAP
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
}`,wp=`#define MATCAP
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
}`,Tp=`#define NORMAL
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
}`,Ap=`#define NORMAL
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
}`,Ep=`#define PHONG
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
}`,Cp=`#define PHONG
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
}`,Rp=`#define STANDARD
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
}`,Pp=`#define STANDARD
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
}`,Ip=`#define TOON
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
}`,Lp=`#define TOON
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
}`,Np=`uniform float size;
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
}`,Dp=`uniform vec3 diffuse;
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
}`,Up=`#include <common>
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
}`,Fp=`uniform vec3 color;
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
}`,Op=`uniform float rotation;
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
}`,Bp=`uniform vec3 diffuse;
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
}`,ee={alphahash_fragment:rf,alphahash_pars_fragment:af,alphamap_fragment:of,alphamap_pars_fragment:lf,alphatest_fragment:cf,alphatest_pars_fragment:hf,aomap_fragment:uf,aomap_pars_fragment:ff,batching_pars_vertex:df,batching_vertex:pf,begin_vertex:mf,beginnormal_vertex:gf,bsdfs:_f,iridescence_fragment:xf,bumpmap_pars_fragment:vf,clipping_planes_fragment:yf,clipping_planes_pars_fragment:Mf,clipping_planes_pars_vertex:Sf,clipping_planes_vertex:bf,color_fragment:wf,color_pars_fragment:Tf,color_pars_vertex:Af,color_vertex:Ef,common:Cf,cube_uv_reflection_fragment:Rf,defaultnormal_vertex:Pf,displacementmap_pars_vertex:If,displacementmap_vertex:Lf,emissivemap_fragment:Nf,emissivemap_pars_fragment:Df,colorspace_fragment:Uf,colorspace_pars_fragment:Ff,envmap_fragment:Of,envmap_common_pars_fragment:Bf,envmap_pars_fragment:zf,envmap_pars_vertex:kf,envmap_physical_pars_fragment:Kf,envmap_vertex:Vf,fog_vertex:Gf,fog_pars_vertex:Hf,fog_fragment:Wf,fog_pars_fragment:Xf,gradientmap_pars_fragment:qf,lightmap_pars_fragment:Yf,lights_lambert_fragment:Zf,lights_lambert_pars_fragment:Jf,lights_pars_begin:$f,lights_toon_fragment:Qf,lights_toon_pars_fragment:jf,lights_phong_fragment:td,lights_phong_pars_fragment:ed,lights_physical_fragment:nd,lights_physical_pars_fragment:id,lights_fragment_begin:sd,lights_fragment_maps:rd,lights_fragment_end:ad,lightprobes_pars_fragment:od,logdepthbuf_fragment:ld,logdepthbuf_pars_fragment:cd,logdepthbuf_pars_vertex:hd,logdepthbuf_vertex:ud,map_fragment:fd,map_pars_fragment:dd,map_particle_fragment:pd,map_particle_pars_fragment:md,metalnessmap_fragment:gd,metalnessmap_pars_fragment:_d,morphinstance_vertex:xd,morphcolor_vertex:vd,morphnormal_vertex:yd,morphtarget_pars_vertex:Md,morphtarget_vertex:Sd,normal_fragment_begin:bd,normal_fragment_maps:wd,normal_pars_fragment:Td,normal_pars_vertex:Ad,normal_vertex:Ed,normalmap_pars_fragment:Cd,clearcoat_normal_fragment_begin:Rd,clearcoat_normal_fragment_maps:Pd,clearcoat_pars_fragment:Id,iridescence_pars_fragment:Ld,opaque_fragment:Nd,packing:Dd,premultiplied_alpha_fragment:Ud,project_vertex:Fd,dithering_fragment:Od,dithering_pars_fragment:Bd,roughnessmap_fragment:zd,roughnessmap_pars_fragment:kd,shadowmap_pars_fragment:Vd,shadowmap_pars_vertex:Gd,shadowmap_vertex:Hd,shadowmask_pars_fragment:Wd,skinbase_vertex:Xd,skinning_pars_vertex:qd,skinning_vertex:Yd,skinnormal_vertex:Zd,specularmap_fragment:Jd,specularmap_pars_fragment:$d,tonemapping_fragment:Kd,tonemapping_pars_fragment:Qd,transmission_fragment:jd,transmission_pars_fragment:tp,uv_pars_fragment:ep,uv_pars_vertex:np,uv_vertex:ip,worldpos_vertex:sp,background_vert:rp,background_frag:ap,backgroundCube_vert:op,backgroundCube_frag:lp,cube_vert:cp,cube_frag:hp,depth_vert:up,depth_frag:fp,distance_vert:dp,distance_frag:pp,equirect_vert:mp,equirect_frag:gp,linedashed_vert:_p,linedashed_frag:xp,meshbasic_vert:vp,meshbasic_frag:yp,meshlambert_vert:Mp,meshlambert_frag:Sp,meshmatcap_vert:bp,meshmatcap_frag:wp,meshnormal_vert:Tp,meshnormal_frag:Ap,meshphong_vert:Ep,meshphong_frag:Cp,meshphysical_vert:Rp,meshphysical_frag:Pp,meshtoon_vert:Ip,meshtoon_frag:Lp,points_vert:Np,points_frag:Dp,shadow_vert:Up,shadow_frag:Fp,sprite_vert:Op,sprite_frag:Bp},Nt={common:{diffuse:{value:new $t(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Qt},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Qt}},envmap:{envMap:{value:null},envMapRotation:{value:new Qt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Qt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Qt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Qt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Qt},normalScale:{value:new ie(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Qt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Qt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Qt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Qt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $t(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new j},probesMax:{value:new j},probesResolution:{value:new j}},points:{diffuse:{value:new $t(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0},uvTransform:{value:new Qt}},sprite:{diffuse:{value:new $t(16777215)},opacity:{value:1},center:{value:new ie(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Qt},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0}}},Fn={basic:{uniforms:Ze([Nt.common,Nt.specularmap,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.fog]),vertexShader:ee.meshbasic_vert,fragmentShader:ee.meshbasic_frag},lambert:{uniforms:Ze([Nt.common,Nt.specularmap,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.fog,Nt.lights,{emissive:{value:new $t(0)},envMapIntensity:{value:1}}]),vertexShader:ee.meshlambert_vert,fragmentShader:ee.meshlambert_frag},phong:{uniforms:Ze([Nt.common,Nt.specularmap,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.fog,Nt.lights,{emissive:{value:new $t(0)},specular:{value:new $t(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ee.meshphong_vert,fragmentShader:ee.meshphong_frag},standard:{uniforms:Ze([Nt.common,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.roughnessmap,Nt.metalnessmap,Nt.fog,Nt.lights,{emissive:{value:new $t(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ee.meshphysical_vert,fragmentShader:ee.meshphysical_frag},toon:{uniforms:Ze([Nt.common,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.gradientmap,Nt.fog,Nt.lights,{emissive:{value:new $t(0)}}]),vertexShader:ee.meshtoon_vert,fragmentShader:ee.meshtoon_frag},matcap:{uniforms:Ze([Nt.common,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.fog,{matcap:{value:null}}]),vertexShader:ee.meshmatcap_vert,fragmentShader:ee.meshmatcap_frag},points:{uniforms:Ze([Nt.points,Nt.fog]),vertexShader:ee.points_vert,fragmentShader:ee.points_frag},dashed:{uniforms:Ze([Nt.common,Nt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ee.linedashed_vert,fragmentShader:ee.linedashed_frag},depth:{uniforms:Ze([Nt.common,Nt.displacementmap]),vertexShader:ee.depth_vert,fragmentShader:ee.depth_frag},normal:{uniforms:Ze([Nt.common,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,{opacity:{value:1}}]),vertexShader:ee.meshnormal_vert,fragmentShader:ee.meshnormal_frag},sprite:{uniforms:Ze([Nt.sprite,Nt.fog]),vertexShader:ee.sprite_vert,fragmentShader:ee.sprite_frag},background:{uniforms:{uvTransform:{value:new Qt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ee.background_vert,fragmentShader:ee.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Qt}},vertexShader:ee.backgroundCube_vert,fragmentShader:ee.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ee.cube_vert,fragmentShader:ee.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ee.equirect_vert,fragmentShader:ee.equirect_frag},distance:{uniforms:Ze([Nt.common,Nt.displacementmap,{referencePosition:{value:new j},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ee.distance_vert,fragmentShader:ee.distance_frag},shadow:{uniforms:Ze([Nt.lights,Nt.fog,{color:{value:new $t(0)},opacity:{value:1}}]),vertexShader:ee.shadow_vert,fragmentShader:ee.shadow_frag}};Fn.physical={uniforms:Ze([Fn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Qt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Qt},clearcoatNormalScale:{value:new ie(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Qt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Qt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Qt},sheen:{value:0},sheenColor:{value:new $t(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Qt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Qt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Qt},transmissionSamplerSize:{value:new ie},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Qt},attenuationDistance:{value:0},attenuationColor:{value:new $t(0)},specularColor:{value:new $t(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Qt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Qt},anisotropyVector:{value:new ie},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Qt}}]),vertexShader:ee.meshphysical_vert,fragmentShader:ee.meshphysical_frag};var _o={r:0,b:0,g:0},zp=new oe,Wh=new Qt;Wh.set(-1,0,0,0,1,0,0,0,1);function kp(n,t,e,i,s,r){let a=new $t(0),o=s===!0?0:1,l,c,f=null,p=0,u=null;function d(C){let N=C.isScene===!0?C.background:null;if(N&&N.isTexture){let T=C.backgroundBlurriness>0;N=t.get(N,T)}return N}function g(C){let N=!1,T=d(C);T===null?m(a,o):T&&T.isColor&&(m(T,1),N=!0);let E=n.xr.getEnvironmentBlendMode();E==="additive"?e.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(n.autoClear||N)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function w(C,N){let T=d(N);T&&(T.isCubeTexture||T.mapping===nr)?(c===void 0&&(c=new De(new ls(1,1,1),new Ue({name:"BackgroundCubeMaterial",uniforms:Li(Fn.backgroundCube.uniforms),vertexShader:Fn.backgroundCube.vertexShader,fragmentShader:Fn.backgroundCube.fragmentShader,side:$e,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,I,B){this.matrixWorld.copyPosition(B.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=T,c.material.uniforms.backgroundBlurriness.value=N.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=N.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(zp.makeRotationFromEuler(N.backgroundRotation)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Wh),c.material.toneMapped=ae.getTransfer(T.colorSpace)!==ge,(f!==T||p!==T.version||u!==n.toneMapping)&&(c.material.needsUpdate=!0,f=T,p=T.version,u=n.toneMapping),c.layers.enableAll(),C.unshift(c,c.geometry,c.material,0,0,null)):T&&T.isTexture&&(l===void 0&&(l=new De(new Js(2,2),new Ue({name:"BackgroundMaterial",uniforms:Li(Fn.background.uniforms),vertexShader:Fn.background.vertexShader,fragmentShader:Fn.background.fragmentShader,side:li,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=T,l.material.uniforms.backgroundIntensity.value=N.backgroundIntensity,l.material.toneMapped=ae.getTransfer(T.colorSpace)!==ge,T.matrixAutoUpdate===!0&&T.updateMatrix(),l.material.uniforms.uvTransform.value.copy(T.matrix),(f!==T||p!==T.version||u!==n.toneMapping)&&(l.material.needsUpdate=!0,f=T,p=T.version,u=n.toneMapping),l.layers.enableAll(),C.unshift(l,l.geometry,l.material,0,0,null))}function m(C,N){C.getRGB(_o,Ll(n)),e.buffers.color.setClear(_o.r,_o.g,_o.b,N,r)}function h(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(C,N=1){a.set(C),o=N,m(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(C){o=C,m(a,o)},render:g,addToRenderList:w,dispose:h}}function Vp(n,t){let e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=u(null),r=s,a=!1;function o(z,q,Z,k,Y){let y=!1,_=p(z,k,Z,q);r!==_&&(r=_,c(r.object)),y=d(z,k,Z,Y),y&&g(z,k,Z,Y),Y!==null&&t.update(Y,n.ELEMENT_ARRAY_BUFFER),(y||a)&&(a=!1,T(z,q,Z,k),Y!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(Y).buffer))}function l(){return n.createVertexArray()}function c(z){return n.bindVertexArray(z)}function f(z){return n.deleteVertexArray(z)}function p(z,q,Z,k){let Y=k.wireframe===!0,y=i[q.id];y===void 0&&(y={},i[q.id]=y);let _=z.isInstancedMesh===!0?z.id:0,M=y[_];M===void 0&&(M={},y[_]=M);let b=M[Z.id];b===void 0&&(b={},M[Z.id]=b);let A=b[Y];return A===void 0&&(A=u(l()),b[Y]=A),A}function u(z){let q=[],Z=[],k=[];for(let Y=0;Y<e;Y++)q[Y]=0,Z[Y]=0,k[Y]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:q,enabledAttributes:Z,attributeDivisors:k,object:z,attributes:{},index:null}}function d(z,q,Z,k){let Y=r.attributes,y=q.attributes,_=0,M=Z.getAttributes();for(let b in M)if(M[b].location>=0){let R=Y[b],W=y[b];if(W===void 0&&(b==="instanceMatrix"&&z.instanceMatrix&&(W=z.instanceMatrix),b==="instanceColor"&&z.instanceColor&&(W=z.instanceColor)),R===void 0||R.attribute!==W||W&&R.data!==W.data)return!0;_++}return r.attributesNum!==_||r.index!==k}function g(z,q,Z,k){let Y={},y=q.attributes,_=0,M=Z.getAttributes();for(let b in M)if(M[b].location>=0){let R=y[b];R===void 0&&(b==="instanceMatrix"&&z.instanceMatrix&&(R=z.instanceMatrix),b==="instanceColor"&&z.instanceColor&&(R=z.instanceColor));let W={};W.attribute=R,R&&R.data&&(W.data=R.data),Y[b]=W,_++}r.attributes=Y,r.attributesNum=_,r.index=k}function w(){let z=r.newAttributes;for(let q=0,Z=z.length;q<Z;q++)z[q]=0}function m(z){h(z,0)}function h(z,q){let Z=r.newAttributes,k=r.enabledAttributes,Y=r.attributeDivisors;Z[z]=1,k[z]===0&&(n.enableVertexAttribArray(z),k[z]=1),Y[z]!==q&&(n.vertexAttribDivisor(z,q),Y[z]=q)}function C(){let z=r.newAttributes,q=r.enabledAttributes;for(let Z=0,k=q.length;Z<k;Z++)q[Z]!==z[Z]&&(n.disableVertexAttribArray(Z),q[Z]=0)}function N(z,q,Z,k,Y,y,_){_===!0?n.vertexAttribIPointer(z,q,Z,Y,y):n.vertexAttribPointer(z,q,Z,k,Y,y)}function T(z,q,Z,k){w();let Y=k.attributes,y=Z.getAttributes(),_=q.defaultAttributeValues;for(let M in y){let b=y[M];if(b.location>=0){let A=Y[M];if(A===void 0&&(M==="instanceMatrix"&&z.instanceMatrix&&(A=z.instanceMatrix),M==="instanceColor"&&z.instanceColor&&(A=z.instanceColor)),A!==void 0){let R=A.normalized,W=A.itemSize,lt=t.get(A);if(lt===void 0)continue;let gt=lt.buffer,ft=lt.type,It=lt.bytesPerElement,J=ft===n.INT||ft===n.UNSIGNED_INT||A.gpuType===Ia;if(A.isInterleavedBufferAttribute){let it=A.data,Tt=it.stride,Bt=A.offset;if(it.isInstancedInterleavedBuffer){for(let Et=0;Et<b.locationSize;Et++)h(b.location+Et,it.meshPerAttribute);z.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let Et=0;Et<b.locationSize;Et++)m(b.location+Et);n.bindBuffer(n.ARRAY_BUFFER,gt);for(let Et=0;Et<b.locationSize;Et++)N(b.location+Et,W/b.locationSize,ft,R,Tt*It,(Bt+W/b.locationSize*Et)*It,J)}else{if(A.isInstancedBufferAttribute){for(let it=0;it<b.locationSize;it++)h(b.location+it,A.meshPerAttribute);z.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=A.meshPerAttribute*A.count)}else for(let it=0;it<b.locationSize;it++)m(b.location+it);n.bindBuffer(n.ARRAY_BUFFER,gt);for(let it=0;it<b.locationSize;it++)N(b.location+it,W/b.locationSize,ft,R,W*It,W/b.locationSize*it*It,J)}}else if(_!==void 0){let R=_[M];if(R!==void 0)switch(R.length){case 2:n.vertexAttrib2fv(b.location,R);break;case 3:n.vertexAttrib3fv(b.location,R);break;case 4:n.vertexAttrib4fv(b.location,R);break;default:n.vertexAttrib1fv(b.location,R)}}}}C()}function E(){L();for(let z in i){let q=i[z];for(let Z in q){let k=q[Z];for(let Y in k){let y=k[Y];for(let _ in y)f(y[_].object),delete y[_];delete k[Y]}}delete i[z]}}function I(z){if(i[z.id]===void 0)return;let q=i[z.id];for(let Z in q){let k=q[Z];for(let Y in k){let y=k[Y];for(let _ in y)f(y[_].object),delete y[_];delete k[Y]}}delete i[z.id]}function B(z){for(let q in i){let Z=i[q];for(let k in Z){let Y=Z[k];if(Y[z.id]===void 0)continue;let y=Y[z.id];for(let _ in y)f(y[_].object),delete y[_];delete Y[z.id]}}}function v(z){for(let q in i){let Z=i[q],k=z.isInstancedMesh===!0?z.id:0,Y=Z[k];if(Y!==void 0){for(let y in Y){let _=Y[y];for(let M in _)f(_[M].object),delete _[M];delete Y[y]}delete Z[k],Object.keys(Z).length===0&&delete i[q]}}}function L(){F(),a=!0,r!==s&&(r=s,c(r.object))}function F(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:L,resetDefaultState:F,dispose:E,releaseStatesOfGeometry:I,releaseStatesOfObject:v,releaseStatesOfProgram:B,initAttributes:w,enableAttribute:m,disableUnusedAttributes:C}}function Gp(n,t,e){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,f){f!==0&&(n.drawArraysInstanced(i,l,c,f),e.update(c,i,f))}function o(l,c,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,f);let u=0;for(let d=0;d<f;d++)u+=c[d];e.update(u,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Hp(n,t,e,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let B=t.get("EXT_texture_filter_anisotropic");s=n.getParameter(B.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(B){return!(B!==rn&&i.convert(B)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(B){let v=B===fn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(B!==sn&&B!==un&&!v&&i.convert(B)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(B){if(B==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";B="mediump"}return B==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",f=l(c);f!==c&&(Yt("WebGLRenderer:",c,"not supported, using",f,"instead."),c=f);let p=e.logarithmicDepthBuffer===!0,u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&u===!1&&Yt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),w=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),h=n.getParameter(n.MAX_VERTEX_ATTRIBS),C=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),N=n.getParameter(n.MAX_VARYING_VECTORS),T=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),E=n.getParameter(n.MAX_SAMPLES),I=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:p,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:g,maxTextureSize:w,maxCubemapSize:m,maxAttributes:h,maxVertexUniforms:C,maxVaryings:N,maxFragmentUniforms:T,maxSamples:E,samples:I}}function Wp(n){let t=this,e=null,i=0,s=!1,r=!1,a=new Sn,o=new Qt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(p,u){let d=p.length!==0||u||i!==0||s;return s=u,i=p.length,d},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(p,u){e=f(p,u,0)},this.setState=function(p,u,d){let g=p.clippingPlanes,w=p.clipIntersection,m=p.clipShadows,h=n.get(p);if(!s||g===null||g.length===0||r&&!m)r?f(null):c();else{let C=r?0:i,N=C*4,T=h.clippingState||null;l.value=T,T=f(g,u,N,d);for(let E=0;E!==N;++E)T[E]=e[E];h.clippingState=T,this.numIntersection=w?this.numPlanes:0,this.numPlanes+=C}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function f(p,u,d,g){let w=p!==null?p.length:0,m=null;if(w!==0){if(m=l.value,g!==!0||m===null){let h=d+w*4,C=u.matrixWorldInverse;o.getNormalMatrix(C),(m===null||m.length<h)&&(m=new Float32Array(h));for(let N=0,T=d;N!==w;++N,T+=4)a.copy(p[N]).applyMatrix4(C,o),a.normal.toArray(m,T),m[T+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=w,t.numIntersection=0,m}}var _s=4,Xp=6,qp=20,Yp=256,fr=new oi,Sh=new $t,Vl=null,Gl=0,Hl=0,Wl=!1,Zp=new j,Ni=new j,vo=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,i=.1,s=100,r={}){let{size:a=256,position:o=Zp}=r;Vl=this._renderer.getRenderTarget(),Gl=this._renderer.getActiveCubeFace(),Hl=this._renderer.getActiveMipmapLevel(),Wl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,i,s,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Th(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=wh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(Vl,Gl,Hl),this._renderer.xr.enabled=Wl,t.scissorTest=!1,gs(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ci||t.mapping===Pi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Vl=this._renderer.getRenderTarget(),Gl=this._renderer.getActiveCubeFace(),Hl=this._renderer.getActiveMipmapLevel(),Wl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Ge,minFilter:Ge,generateMipmaps:!1,type:fn,format:rn,colorSpace:Us,depthBuffer:!1},s=bh(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=bh(t,e,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Jp(r)),this._blurMaterial=Kp(r,t,e),this._ggxMaterial=$p(r,t,e)}return s}_compileMaterial(t){let e=new De(new Fe,t);this._renderer.compile(e,fr)}_sceneToCubeUV(t,e,i,s,r){let l=new tn(90,1,e,i),c=[1,-1,1,1,1,1],f=[1,1,1,-1,-1,-1],p=this._renderer,u=p.autoClear,d=p.toneMapping;p.getClearColor(Sh),p.toneMapping=Tn,p.autoClear=!1,p.state.buffers.depth.getReversed()&&(p.setRenderTarget(s),p.clearDepth(),p.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new De(new ls,new Hs({name:"PMREM.Background",side:$e,depthWrite:!1,depthTest:!1})));let w=this._backgroundBox,m=w.material,h=!1,C=t.background;C?C.isColor&&(m.color.copy(C),t.background=null,h=!0):(m.color.copy(Sh),h=!0);for(let N=0;N<6;N++){let T=N%3;T===0?(l.up.set(0,c[N],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+f[N],r.y,r.z)):T===1?(l.up.set(0,0,c[N]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+f[N],r.z)):(l.up.set(0,c[N],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+f[N]));let E=this._cubeSize;gs(s,T*E,N>2?E:0,E,E),p.setRenderTarget(s),h&&p.render(w,l),p.render(t,l)}p.toneMapping=d,p.autoClear=u,t.background=C}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===ci||t.mapping===Pi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Th()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=wh());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;gs(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(a,fr)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=i}_applyGGXFilter(t,e,i){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),f=e/(this._lodMeshes.length-1),p=Math.sqrt(c*c-f*f),u=c*1.25,d=p*u,{_lodMax:g}=this,w=this._sizeLods[i],m=3*w*(i>g-_s?i-g+_s:0),h=4*(this._cubeSize-w);l.envMap.value=t.texture,l.roughness.value=d,l.mipInt.value=g-e,gs(r,m,h,3*w,2*w),s.setRenderTarget(r),s.render(o,fr),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=g-i,gs(t,m,h,3*w,2*w),s.setRenderTarget(t),s.render(o,fr)}_blur(t,e,i,s){let r=this._pingPongRenderTarget,a=Math.min(s,Math.PI)/Math.SQRT2;this._blurPass(t,r,e,i,a),this._blurPass(r,t,i,i,a)}_blurPass(t,e,i,s,r){let a=this._renderer,o=this._blurMaterial,l=this._lodMeshes[s];l.material=o;let c=o.uniforms;c.envMap.value=t.texture,c.sigma.value=r,c.mipInt.value=this._lodMax-i;let f=this._sizeLods[s],p=3*f*(s>this._lodMax-_s?s-this._lodMax+_s:0),u=4*(this._cubeSize-f);gs(e,p,u,3*f,2*f),a.setRenderTarget(e),a.render(l,fr)}};function Jp(n){let t=[],e=[],i=n,s=n-_s+1+Xp;for(let r=0;r<s;r++){let a=Math.pow(2,i);t.push(a);let o=1/(a-2),l=-o,c=1+o,f=[l,l,c,l,c,c,l,l,c,c,l,c],p=6,u=6,d=3,g=new Float32Array(d*u*p),w=new Float32Array(d*u*p);for(let h=0;h<p;h++){let C=h%3*2/3-1,N=h>2?0:-1,T=[C,N,0,C+2/3,N,0,C+2/3,N+1,0,C,N,0,C+2/3,N+1,0,C,N+1,0];g.set(T,d*u*h);for(let E=0;E<u;E++){let I=f[E*2]*2-1,B=f[E*2+1]*2-1;h===0?Ni.set(1,B,I):h===1?Ni.set(-I,1,-B):h===2?Ni.set(-I,B,1):h===3?Ni.set(-1,B,-I):h===4?Ni.set(-I,-1,B):Ni.set(I,B,-1),Ni.toArray(w,(h*u+E)*d)}}let m=new Fe;m.setAttribute("position",new Se(g,d)),m.setAttribute("outputDirection",new Se(w,d)),e.push(new De(m,null)),i>_s&&i--}return{lodMeshes:e,sizeLods:t}}function bh(n,t,e){let i=new He(n,t,e);return i.texture.mapping=nr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function gs(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function $p(n,t,e){return new Ue({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Yp,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:So(),fragmentShader:`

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
		`,blending:Nn,depthTest:!1,depthWrite:!1})}function Kp(n,t,e){return new Ue({name:"SphericalGaussianBlur",defines:{SAMPLES:qp,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:So(),fragmentShader:`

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
		`,blending:Nn,depthTest:!1,depthWrite:!1})}function wh(){return new Ue({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:So(),fragmentShader:`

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
		`,blending:Nn,depthTest:!1,depthWrite:!1})}function Th(){return new Ue({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:So(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Nn,depthTest:!1,depthWrite:!1})}function So(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var yo=class extends He{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Ws(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ls(5,5,5),r=new Ue({name:"CubemapFromEquirect",uniforms:Li(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:$e,blending:Nn});r.uniforms.tEquirect.value=e;let a=new De(s,r),o=e.minFilter;return e.minFilter===hi&&(e.minFilter=Ge),new wa(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,s);t.setRenderTarget(r)}};function Qp(n){let t=new WeakMap,e=new WeakMap,i=null;function s(u,d=!1){return u==null?null:d?a(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===Ca||d===Ra)if(t.has(u)){let g=t.get(u).texture;return o(g,u.mapping)}else{let g=u.image;if(g&&g.height>0){let w=new yo(g.height);return w.fromEquirectangularTexture(n,u),t.set(u,w),u.addEventListener("dispose",c),o(w.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture){let d=u.mapping,g=d===Ca||d===Ra,w=d===ci||d===Pi;if(g||w){let m=e.get(u),h=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==h)return i===null&&(i=new vo(n)),m=g?i.fromEquirectangular(u,m):i.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),m.texture;if(m!==void 0)return m.texture;{let C=u.image;return g&&C&&C.height>0||w&&C&&l(C)?(i===null&&(i=new vo(n)),m=g?i.fromEquirectangular(u):i.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),u.addEventListener("dispose",f),m.texture):null}}}return u}function o(u,d){return d===Ca?u.mapping=ci:d===Ra&&(u.mapping=Pi),u}function l(u){let d=0,g=6;for(let w=0;w<g;w++)u[w]!==void 0&&d++;return d===g}function c(u){let d=u.target;d.removeEventListener("dispose",c);let g=t.get(d);g!==void 0&&(t.delete(d),g.dispose())}function f(u){let d=u.target;d.removeEventListener("dispose",f);let g=e.get(d);g!==void 0&&(e.delete(d),g.dispose())}function p(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:p}}function jp(n){let t={};function e(i){if(t[i]!==void 0)return t[i];let s=n.getExtension(i);return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&bi("WebGLRenderer: "+i+" extension not supported."),s}}}function tm(n,t,e,i){let s={},r=new WeakMap;function a(p){let u=p.target;u.index!==null&&t.remove(u.index);for(let g in u.attributes)t.remove(u.attributes[g]);u.removeEventListener("dispose",a),delete s[u.id];let d=r.get(u);d&&(t.remove(d),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function o(p,u){return s[u.id]===!0||(u.addEventListener("dispose",a),s[u.id]=!0,e.memory.geometries++),u}function l(p){let u=p.attributes;for(let d in u)t.update(u[d],n.ARRAY_BUFFER)}function c(p){let u=[],d=p.index,g=p.attributes.position,w=0;if(g===void 0)return;if(d!==null){let C=d.array;w=d.version;for(let N=0,T=C.length;N<T;N+=3){let E=C[N+0],I=C[N+1],B=C[N+2];u.push(E,I,I,B,B,E)}}else{let C=g.array;w=g.version;for(let N=0,T=C.length/3-1;N<T;N+=3){let E=N+0,I=N+1,B=N+2;u.push(E,I,I,B,B,E)}}let m=new(g.count>=65535?Vs:ks)(u,1);m.version=w;let h=r.get(p);h&&t.remove(h),r.set(p,m)}function f(p){let u=r.get(p);if(u){let d=p.index;d!==null&&u.version<d.version&&c(p)}else c(p);return r.get(p)}return{get:o,update:l,getWireframeAttribute:f}}function em(n,t,e){let i;function s(p){i=p}let r,a;function o(p){r=p.type,a=p.bytesPerElement}function l(p,u){n.drawElements(i,u,r,p*a),e.update(u,i,1)}function c(p,u,d){d!==0&&(n.drawElementsInstanced(i,u,r,p*a,d),e.update(u,i,d))}function f(p,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,r,p,0,d);let w=0;for(let m=0;m<d;m++)w+=u[m];e.update(w,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=f}function nm(n){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(r/3);break;case n.LINES:e.lines+=o*(r/2);break;case n.LINE_STRIP:e.lines+=o*(r-1);break;case n.LINE_LOOP:e.lines+=o*r;break;case n.POINTS:e.points+=o*r;break;default:Zt("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function im(n,t,e){let i=new WeakMap,s=new be;function r(a,o,l){let c=a.morphTargetInfluences,f=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,p=f!==void 0?f.length:0,u=i.get(o);if(u===void 0||u.count!==p){let L=function(){B.dispose(),i.delete(o),o.removeEventListener("dispose",L)};u!==void 0&&u.texture.dispose();let d=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,w=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],h=o.morphAttributes.normal||[],C=o.morphAttributes.color||[],N=0;d===!0&&(N=1),g===!0&&(N=2),w===!0&&(N=3);let T=o.attributes.position.count*N,E=1;T>t.maxTextureSize&&(E=Math.ceil(T/t.maxTextureSize),T=t.maxTextureSize);let I=new Float32Array(T*E*4*p),B=new Bs(I,T,E,p);B.type=un,B.needsUpdate=!0;let v=N*4;for(let F=0;F<p;F++){let z=m[F],q=h[F],Z=C[F],k=T*E*4*F;for(let Y=0;Y<z.count;Y++){let y=Y*v;d===!0&&(s.fromBufferAttribute(z,Y),I[k+y+0]=s.x,I[k+y+1]=s.y,I[k+y+2]=s.z,I[k+y+3]=0),g===!0&&(s.fromBufferAttribute(q,Y),I[k+y+4]=s.x,I[k+y+5]=s.y,I[k+y+6]=s.z,I[k+y+7]=0),w===!0&&(s.fromBufferAttribute(Z,Y),I[k+y+8]=s.x,I[k+y+9]=s.y,I[k+y+10]=s.z,I[k+y+11]=Z.itemSize===4?s.w:1)}}u={count:p,texture:B,size:new ie(T,E)},i.set(o,u),o.addEventListener("dispose",L)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let d=0;for(let w=0;w<c.length;w++)d+=c[w];let g=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:r}}function sm(n,t,e,i,s){let r=new WeakMap;function a(c){let f=s.render.frame,p=c.geometry,u=t.get(c,p);if(r.get(u)!==f&&(t.update(u),r.set(u,f)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==f&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,f))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==f&&(d.update(),r.set(d,f))}return u}function o(){r=new WeakMap}function l(c){let f=c.target;f.removeEventListener("dispose",l),i.releaseStatesOfObject(f),e.remove(f.instanceMatrix),f.instanceColor!==null&&e.remove(f.instanceColor)}return{update:a,dispose:o}}var rm={[gl]:"LINEAR_TONE_MAPPING",[_l]:"REINHARD_TONE_MAPPING",[xl]:"CINEON_TONE_MAPPING",[vl]:"ACES_FILMIC_TONE_MAPPING",[Ml]:"AGX_TONE_MAPPING",[Sl]:"NEUTRAL_TONE_MAPPING",[yl]:"CUSTOM_TONE_MAPPING"};function am(n,t,e,i,s,r){let a=new He(t,e,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=new Fe;c.setAttribute("position",new mn([-1,3,0,-1,-1,0,3,-1,0],3)),c.setAttribute("uv",new mn([0,2,0,0,2,0],2));let f=new ua({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),p=new De(c,f),u=new oi(-1,1,1,-1,0,1),d=null,g=null,w=!1,m,h=null,C=[],N=!1;this.setSize=function(T,E){a.setSize(T,E),o!==null&&o.setSize(T,E),l!==null&&l.setSize(T,E);for(let I=0;I<C.length;I++){let B=C[I];B.setSize&&B.setSize(T,E)}},this.setEffects=function(T){C=T,N=C.length>0&&C[0].isRenderPass===!0;let E=a.width,I=a.height;C.length>0&&o===null&&(o=new He(E,I,{type:fn,depthBuffer:!1,stencilBuffer:!1}),l=new He(E,I,{type:fn,depthBuffer:!1,stencilBuffer:!1}));for(let B=0;B<C.length;B++){let v=C[B];v.setSize&&v.setSize(E,I)}},this.begin=function(T,E){if(w||T.toneMapping===Tn&&C.length===0)return!1;if(h=E,E!==null){let I=E.width,B=E.height;(a.width!==I||a.height!==B)&&this.setSize(I,B)}return N===!1&&T.setRenderTarget(a),m=T.toneMapping,T.toneMapping=Tn,!0},this.hasRenderPass=function(){return N},this.end=function(T,E){T.toneMapping=m,w=!0;let I=a,B=o;for(let v=0;v<C.length;v++){let L=C[v];L.enabled!==!1&&(L.render(T,B,I,E),L.needsSwap!==!1&&(I=B,B=B===o?l:o))}if(d!==T.outputColorSpace||g!==T.toneMapping){d=T.outputColorSpace,g=T.toneMapping,f.defines={},ae.getTransfer(d)===ge&&(f.defines.SRGB_TRANSFER="");let v=rm[g];v&&(f.defines[v]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=I.texture,T.setRenderTarget(h),T.render(p,u),h=null,w=!1},this.isCompositing=function(){return w},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c.dispose(),f.dispose()}}var Xh=new en,Yl=new Ln(1,1),qh=new Bs,Yh=new la,Zh=new Ws,Ah=[],Eh=[],Ch=new Float32Array(16),Rh=new Float32Array(9),Ph=new Float32Array(4);function vs(n,t,e){let i=n[0];if(i<=0||i>0)return n;let s=t*e,r=Ah[s];if(r===void 0&&(r=new Float32Array(s),Ah[s]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(r,o)}return r}function Oe(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Be(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function bo(n,t){let e=Eh[t];e===void 0&&(e=new Int32Array(t),Eh[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function om(n,t){let e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function lm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;n.uniform2fv(this.addr,t),Be(e,t)}}function cm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Oe(e,t))return;n.uniform3fv(this.addr,t),Be(e,t)}}function hm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;n.uniform4fv(this.addr,t),Be(e,t)}}function um(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Oe(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,i))return;Ph.set(i),n.uniformMatrix2fv(this.addr,!1,Ph),Be(e,i)}}function fm(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Oe(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,i))return;Rh.set(i),n.uniformMatrix3fv(this.addr,!1,Rh),Be(e,i)}}function dm(n,t){let e=this.cache,i=t.elements;if(i===void 0){if(Oe(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,i))return;Ch.set(i),n.uniformMatrix4fv(this.addr,!1,Ch),Be(e,i)}}function pm(n,t){let e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function mm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;n.uniform2iv(this.addr,t),Be(e,t)}}function gm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;n.uniform3iv(this.addr,t),Be(e,t)}}function _m(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;n.uniform4iv(this.addr,t),Be(e,t)}}function xm(n,t){let e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function vm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;n.uniform2uiv(this.addr,t),Be(e,t)}}function ym(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;n.uniform3uiv(this.addr,t),Be(e,t)}}function Mm(n,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;n.uniform4uiv(this.addr,t),Be(e,t)}}function Sm(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(Yl.compareFunction=e.isReversedDepthBuffer()?go:mo,r=Yl):r=Xh,e.setTexture2D(t||r,s)}function bm(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||Yh,s)}function wm(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||Zh,s)}function Tm(n,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||qh,s)}function Am(n){switch(n){case 5126:return om;case 35664:return lm;case 35665:return cm;case 35666:return hm;case 35674:return um;case 35675:return fm;case 35676:return dm;case 5124:case 35670:return pm;case 35667:case 35671:return mm;case 35668:case 35672:return gm;case 35669:case 35673:return _m;case 5125:return xm;case 36294:return vm;case 36295:return ym;case 36296:return Mm;case 35678:case 36198:case 36298:case 36306:case 35682:return Sm;case 35679:case 36299:case 36307:return bm;case 35680:case 36300:case 36308:case 36293:return wm;case 36289:case 36303:case 36311:case 36292:return Tm}}function Em(n,t){n.uniform1fv(this.addr,t)}function Cm(n,t){let e=vs(t,this.size,2);n.uniform2fv(this.addr,e)}function Rm(n,t){let e=vs(t,this.size,3);n.uniform3fv(this.addr,e)}function Pm(n,t){let e=vs(t,this.size,4);n.uniform4fv(this.addr,e)}function Im(n,t){let e=vs(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Lm(n,t){let e=vs(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Nm(n,t){let e=vs(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Dm(n,t){n.uniform1iv(this.addr,t)}function Um(n,t){n.uniform2iv(this.addr,t)}function Fm(n,t){n.uniform3iv(this.addr,t)}function Om(n,t){n.uniform4iv(this.addr,t)}function Bm(n,t){n.uniform1uiv(this.addr,t)}function zm(n,t){n.uniform2uiv(this.addr,t)}function km(n,t){n.uniform3uiv(this.addr,t)}function Vm(n,t){n.uniform4uiv(this.addr,t)}function Gm(n,t,e){let i=this.cache,s=t.length,r=bo(e,s);Oe(i,r)||(n.uniform1iv(this.addr,r),Be(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=Yl:a=Xh;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function Hm(n,t,e){let i=this.cache,s=t.length,r=bo(e,s);Oe(i,r)||(n.uniform1iv(this.addr,r),Be(i,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Yh,r[a])}function Wm(n,t,e){let i=this.cache,s=t.length,r=bo(e,s);Oe(i,r)||(n.uniform1iv(this.addr,r),Be(i,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||Zh,r[a])}function Xm(n,t,e){let i=this.cache,s=t.length,r=bo(e,s);Oe(i,r)||(n.uniform1iv(this.addr,r),Be(i,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||qh,r[a])}function qm(n){switch(n){case 5126:return Em;case 35664:return Cm;case 35665:return Rm;case 35666:return Pm;case 35674:return Im;case 35675:return Lm;case 35676:return Nm;case 5124:case 35670:return Dm;case 35667:case 35671:return Um;case 35668:case 35672:return Fm;case 35669:case 35673:return Om;case 5125:return Bm;case 36294:return zm;case 36295:return km;case 36296:return Vm;case 35678:case 36198:case 36298:case 36306:case 35682:return Gm;case 35679:case 36299:case 36307:return Hm;case 35680:case 36300:case 36308:case 36293:return Wm;case 36289:case 36303:case 36311:case 36292:return Xm}}var Zl=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Am(e.type)}},Jl=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=qm(e.type)}},$l=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],i)}}},Xl=/(\w+)(\])?(\[|\.)?/g;function Ih(n,t){n.seq.push(t),n.map[t.id]=t}function Ym(n,t,e){let i=n.name,s=i.length;for(Xl.lastIndex=0;;){let r=Xl.exec(i),a=Xl.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Ih(e,c===void 0?new Zl(o,n,t):new Jl(o,n,t));break}else{let p=e.map[o];p===void 0&&(p=new $l(o),Ih(e,p)),e=p}}}var xs=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Ym(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,i,s){let r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&i.push(a)}return i}};function Lh(n,t,e){let i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}var Zm=37297,Jm=0;function $m(n,t){let e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var Nh=new Qt;function Km(n){ae._getMatrix(Nh,ae.workingColorSpace,n);let t=`mat3( ${Nh.elements.map(e=>e.toFixed(4))} )`;switch(ae.getTransfer(n)){case Fs:return[t,"LinearTransferOETF"];case ge:return[t,"sRGBTransferOETF"];default:return Yt("WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Dh(n,t,e){let i=n.getShaderParameter(t,n.COMPILE_STATUS),r=(n.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+$m(n.getShaderSource(t),o)}else return r}function Qm(n,t){let e=Km(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}var jm={[gl]:"Linear",[_l]:"Reinhard",[xl]:"Cineon",[vl]:"ACESFilmic",[Ml]:"AgX",[Sl]:"Neutral",[yl]:"Custom"};function t0(n,t){let e=jm[t];return e===void 0?(Yt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var xo=new j;function e0(){ae.getLuminanceCoefficients(xo);let n=xo.x.toFixed(4),t=xo.y.toFixed(4),e=xo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function n0(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(pr).join(`
`)}function i0(n){let t=[];for(let e in n){let i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function s0(n,t){let e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(t,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function pr(n){return n!==""}function Uh(n,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Fh(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var r0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Kl(n){return n.replace(r0,o0)}var a0=new Map;function o0(n,t){let e=ee[t];if(e===void 0){let i=a0.get(t);if(i!==void 0)e=ee[i],Yt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">")}return Kl(e)}var l0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Oh(n){return n.replace(l0,c0)}function c0(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Bh(n){let t=`precision ${n.precision} float;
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
#define LOW_PRECISION`),t}var h0={[Ci]:"SHADOWMAP_TYPE_PCF",[fs]:"SHADOWMAP_TYPE_VSM"};function u0(n){return h0[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var f0={[ci]:"ENVMAP_TYPE_CUBE",[Pi]:"ENVMAP_TYPE_CUBE",[nr]:"ENVMAP_TYPE_CUBE_UV"};function d0(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":f0[n.envMapMode]||"ENVMAP_TYPE_CUBE"}var p0={[Pi]:"ENVMAP_MODE_REFRACTION"};function m0(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":p0[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var g0={[Ea]:"ENVMAP_BLENDING_MULTIPLY",[Kc]:"ENVMAP_BLENDING_MIX",[Qc]:"ENVMAP_BLENDING_ADD"};function _0(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":g0[n.combine]||"ENVMAP_BLENDING_NONE"}function x0(n){let t=n.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function v0(n,t,e,i){let s=n.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=u0(e),c=d0(e),f=m0(e),p=_0(e),u=x0(e),d=n0(e),g=i0(r),w=s.createProgram(),m,h,C=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(pr).join(`
`),m.length>0&&(m+=`
`),h=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(pr).join(`
`),h.length>0&&(h+=`
`)):(m=[Bh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+f:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(pr).join(`
`),h=[Bh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+f:"",e.envMap?"#define "+p:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Tn?"#define TONE_MAPPING":"",e.toneMapping!==Tn?ee.tonemapping_pars_fragment:"",e.toneMapping!==Tn?t0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ee.colorspace_pars_fragment,Qm("linearToOutputTexel",e.outputColorSpace),e0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(pr).join(`
`)),a=Kl(a),a=Uh(a,e),a=Fh(a,e),o=Kl(o),o=Uh(o,e),o=Fh(o,e),a=Oh(a),o=Oh(o),e.isRawShaderMaterial!==!0&&(C=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,h=["#define varying in",e.glslVersion===hr?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===hr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+h);let N=C+m+a,T=C+h+o,E=Lh(s,s.VERTEX_SHADER,N),I=Lh(s,s.FRAGMENT_SHADER,T);s.attachShader(w,E),s.attachShader(w,I),e.index0AttributeName!==void 0?s.bindAttribLocation(w,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(w,0,"position"),s.linkProgram(w);function B(z){if(n.debug.checkShaderErrors){let q=s.getProgramInfoLog(w)||"",Z=s.getShaderInfoLog(E)||"",k=s.getShaderInfoLog(I)||"",Y=q.trim(),y=Z.trim(),_=k.trim(),M=!0,b=!0;if(s.getProgramParameter(w,s.LINK_STATUS)===!1)if(M=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,w,E,I);else{let A=Dh(s,E,"vertex"),R=Dh(s,I,"fragment");Zt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(w,s.VALIDATE_STATUS)+`

Material Name: `+z.name+`
Material Type: `+z.type+`

Program Info Log: `+Y+`
`+A+`
`+R)}else Y!==""?Yt("WebGLProgram: Program Info Log:",Y):(y===""||_==="")&&(b=!1);b&&(z.diagnostics={runnable:M,programLog:Y,vertexShader:{log:y,prefix:m},fragmentShader:{log:_,prefix:h}})}s.deleteShader(E),s.deleteShader(I),v=new xs(s,w),L=s0(s,w)}let v;this.getUniforms=function(){return v===void 0&&B(this),v};let L;this.getAttributes=function(){return L===void 0&&B(this),L};let F=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return F===!1&&(F=s.getProgramParameter(w,Zm)),F},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(w),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Jm++,this.cacheKey=t,this.usedTimes=1,this.program=w,this.vertexShader=E,this.fragmentShader=I,this}var y0=0,Ql=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new jl(t),e.set(t,i)),i}},jl=class{constructor(t){this.id=y0++,this.code=t,this.usedTimes=0}};function M0(n){return n===fi||n===lr||n===cr}function S0(n,t,e,i,s,r){let a=new zs,o=new Ql,l=new Set,c=[],f=new Map,p=i.logarithmicDepthBuffer,u=i.precision,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(v){return l.add(v),v===0?"uv":`uv${v}`}function w(v,L,F,z,q,Z){let k=z.fog,Y=q.geometry,y=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?z.environment:null,_=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,M=t.get(v.envMap||y,_),b=M&&M.mapping===nr?M.image.height:null,A=d[v.type];v.precision!==null&&(u=i.getMaxPrecision(v.precision),u!==v.precision&&Yt("WebGLProgram.getParameters:",v.precision,"not supported, using",u,"instead."));let R=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,W=R!==void 0?R.length:0,lt=0;Y.morphAttributes.position!==void 0&&(lt=1),Y.morphAttributes.normal!==void 0&&(lt=2),Y.morphAttributes.color!==void 0&&(lt=3);let gt,ft,It,J;if(A){let ye=Fn[A];gt=ye.vertexShader,ft=ye.fragmentShader}else{gt=v.vertexShader,ft=v.fragmentShader;let ye=o.getVertexShaderStage(v),ue=o.getFragmentShaderStage(v);o.update(v,ye,ue),It=ye.id,J=ue.id}let it=n.getRenderTarget(),Tt=n.state.buffers.depth.getReversed(),Bt=q.isInstancedMesh===!0,Et=q.isBatchedMesh===!0,Jt=!!v.map,ve=!!v.matcap,qt=!!M,ne=!!v.aoMap,ce=!!v.lightMap,jt=!!v.bumpMap&&v.wireframe===!1,xe=!!v.normalMap,Ae=!!v.displacementMap,Pe=!!v.emissiveMap,Me=!!v.metalnessMap,me=!!v.roughnessMap,X=v.anisotropy>0,ze=v.clearcoat>0,pe=v.dispersion>0,P=v.retroreflectivity>0,x=v.iridescence>0,K=v.sheen>0,nt=v.transmission>0,ot=X&&!!v.anisotropyMap,St=ze&&!!v.clearcoatMap,mt=ze&&!!v.clearcoatNormalMap,rt=ze&&!!v.clearcoatRoughnessMap,ut=x&&!!v.iridescenceMap,yt=x&&!!v.iridescenceThicknessMap,Ft=K&&!!v.sheenColorMap,Rt=K&&!!v.sheenRoughnessMap,_t=!!v.specularMap,Vt=!!v.specularColorMap,Xt=!!v.specularIntensityMap,Kt=nt&&!!v.transmissionMap,H=nt&&!!v.thicknessMap,Ct=!!v.gradientMap,ct=!!v.alphaMap,At=v.alphaTest>0,Dt=!!v.alphaHash,dt=!!v.extensions,Ht=Tn;v.toneMapped&&(it===null||it.isXRRenderTarget===!0)&&(Ht=n.toneMapping);let zt={shaderID:A,shaderType:v.type,shaderName:v.name,vertexShader:gt,fragmentShader:ft,defines:v.defines,customVertexShaderID:It,customFragmentShaderID:J,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:u,batching:Et,batchingColor:Et&&q._colorsTexture!==null,instancing:Bt,instancingColor:Bt&&q.instanceColor!==null,instancingMorph:Bt&&q.morphTexture!==null,outputColorSpace:it===null?n.outputColorSpace:it.isXRRenderTarget===!0?it.texture.colorSpace:ae.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Jt,matcap:ve,envMap:qt,envMapMode:qt&&M.mapping,envMapCubeUVHeight:b,aoMap:ne,lightMap:ce,bumpMap:jt,normalMap:xe,displacementMap:Ae,emissiveMap:Pe,normalMapObjectSpace:xe&&v.normalMapType===eh,normalMapTangentSpace:xe&&v.normalMapType===po,packedNormalMap:xe&&v.normalMapType===po&&M0(v.normalMap.format),metalnessMap:Me,roughnessMap:me,anisotropy:X,anisotropyMap:ot,clearcoat:ze,clearcoatMap:St,clearcoatNormalMap:mt,clearcoatRoughnessMap:rt,dispersion:pe,retroreflection:P,iridescence:x,iridescenceMap:ut,iridescenceThicknessMap:yt,sheen:K,sheenColorMap:Ft,sheenRoughnessMap:Rt,specularMap:_t,specularColorMap:Vt,specularIntensityMap:Xt,transmission:nt,transmissionMap:Kt,thicknessMap:H,gradientMap:Ct,opaque:v.transparent===!1&&v.blending===ds&&v.alphaToCoverage===!1,alphaMap:ct,alphaTest:At,alphaHash:Dt,combine:v.combine,mapUv:Jt&&g(v.map.channel),aoMapUv:ne&&g(v.aoMap.channel),lightMapUv:ce&&g(v.lightMap.channel),bumpMapUv:jt&&g(v.bumpMap.channel),normalMapUv:xe&&g(v.normalMap.channel),displacementMapUv:Ae&&g(v.displacementMap.channel),emissiveMapUv:Pe&&g(v.emissiveMap.channel),metalnessMapUv:Me&&g(v.metalnessMap.channel),roughnessMapUv:me&&g(v.roughnessMap.channel),anisotropyMapUv:ot&&g(v.anisotropyMap.channel),clearcoatMapUv:St&&g(v.clearcoatMap.channel),clearcoatNormalMapUv:mt&&g(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:rt&&g(v.clearcoatRoughnessMap.channel),iridescenceMapUv:ut&&g(v.iridescenceMap.channel),iridescenceThicknessMapUv:yt&&g(v.iridescenceThicknessMap.channel),sheenColorMapUv:Ft&&g(v.sheenColorMap.channel),sheenRoughnessMapUv:Rt&&g(v.sheenRoughnessMap.channel),specularMapUv:_t&&g(v.specularMap.channel),specularColorMapUv:Vt&&g(v.specularColorMap.channel),specularIntensityMapUv:Xt&&g(v.specularIntensityMap.channel),transmissionMapUv:Kt&&g(v.transmissionMap.channel),thicknessMapUv:H&&g(v.thicknessMap.channel),alphaMapUv:ct&&g(v.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(xe||X),vertexNormals:!!Y.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:q.isPoints===!0&&!!Y.attributes.uv&&(Jt||ct),fog:!!k,useFog:v.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||Y.attributes.normal===void 0&&xe===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:p,reversedDepthBuffer:Tt,skinning:q.isSkinnedMesh===!0,hasPositionAttribute:Y.attributes.position!==void 0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:W,morphTextureStride:lt,numSunLights:L.sun.length,numDirLights:L.directional.length,numPointLights:L.point.length,numSpotLights:L.spot.length,numSpotLightMaps:L.spotLightMap.length,numRectAreaLights:L.rectArea.length,numHemiLights:L.hemi.length,numSunLightShadows:L.sunShadowMap.length,numDirLightShadows:L.directionalShadowMap.length,numPointLightShadows:L.pointShadowMap.length,numSpotLightShadows:L.spotShadowMap.length,numSpotLightShadowsWithMaps:L.numSpotLightShadowsWithMaps,numLightProbes:L.numLightProbes,numLightProbeGrids:Z.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&F.length>0,shadowMapType:n.shadowMap.type,toneMapping:Ht,decodeVideoTexture:Jt&&v.map.isVideoTexture===!0&&ae.getTransfer(v.map.colorSpace)===ge,decodeVideoTextureEmissive:Pe&&v.emissiveMap.isVideoTexture===!0&&ae.getTransfer(v.emissiveMap.colorSpace)===ge,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===nn,flipSided:v.side===$e,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:dt&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(dt&&v.extensions.multiDraw===!0||Et)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return zt.vertexUv1s=l.has(1),zt.vertexUv2s=l.has(2),zt.vertexUv3s=l.has(3),l.clear(),zt}function m(v){let L=[];if(v.shaderID?L.push(v.shaderID):(L.push(v.customVertexShaderID),L.push(v.customFragmentShaderID)),v.defines!==void 0)for(let F in v.defines)L.push(F),L.push(v.defines[F]);return v.isRawShaderMaterial===!1&&(h(L,v),C(L,v),L.push(n.outputColorSpace)),L.push(v.customProgramCacheKey),L.join()}function h(v,L){v.push(L.precision),v.push(L.outputColorSpace),v.push(L.envMapMode),v.push(L.envMapCubeUVHeight),v.push(L.mapUv),v.push(L.alphaMapUv),v.push(L.lightMapUv),v.push(L.aoMapUv),v.push(L.bumpMapUv),v.push(L.normalMapUv),v.push(L.displacementMapUv),v.push(L.emissiveMapUv),v.push(L.metalnessMapUv),v.push(L.roughnessMapUv),v.push(L.anisotropyMapUv),v.push(L.clearcoatMapUv),v.push(L.clearcoatNormalMapUv),v.push(L.clearcoatRoughnessMapUv),v.push(L.iridescenceMapUv),v.push(L.iridescenceThicknessMapUv),v.push(L.sheenColorMapUv),v.push(L.sheenRoughnessMapUv),v.push(L.specularMapUv),v.push(L.specularColorMapUv),v.push(L.specularIntensityMapUv),v.push(L.transmissionMapUv),v.push(L.thicknessMapUv),v.push(L.combine),v.push(L.fogExp2),v.push(L.sizeAttenuation),v.push(L.morphTargetsCount),v.push(L.morphAttributeCount),v.push(L.numSunLights),v.push(L.numDirLights),v.push(L.numPointLights),v.push(L.numSpotLights),v.push(L.numSpotLightMaps),v.push(L.numHemiLights),v.push(L.numRectAreaLights),v.push(L.numSunLightShadows),v.push(L.numDirLightShadows),v.push(L.numPointLightShadows),v.push(L.numSpotLightShadows),v.push(L.numSpotLightShadowsWithMaps),v.push(L.numLightProbes),v.push(L.shadowMapType),v.push(L.toneMapping),v.push(L.numClippingPlanes),v.push(L.numClipIntersection),v.push(L.depthPacking)}function C(v,L){a.disableAll(),L.instancing&&a.enable(0),L.instancingColor&&a.enable(1),L.instancingMorph&&a.enable(2),L.matcap&&a.enable(3),L.envMap&&a.enable(4),L.normalMapObjectSpace&&a.enable(5),L.normalMapTangentSpace&&a.enable(6),L.clearcoat&&a.enable(7),L.iridescence&&a.enable(8),L.alphaTest&&a.enable(9),L.vertexColors&&a.enable(10),L.vertexAlphas&&a.enable(11),L.vertexUv1s&&a.enable(12),L.vertexUv2s&&a.enable(13),L.vertexUv3s&&a.enable(14),L.vertexTangents&&a.enable(15),L.anisotropy&&a.enable(16),L.alphaHash&&a.enable(17),L.batching&&a.enable(18),L.dispersion&&a.enable(19),L.retroreflection&&a.enable(24),L.batchingColor&&a.enable(20),L.gradientMap&&a.enable(21),L.packedNormalMap&&a.enable(22),L.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),L.fog&&a.enable(0),L.useFog&&a.enable(1),L.flatShading&&a.enable(2),L.logarithmicDepthBuffer&&a.enable(3),L.reversedDepthBuffer&&a.enable(4),L.skinning&&a.enable(5),L.morphTargets&&a.enable(6),L.morphNormals&&a.enable(7),L.morphColors&&a.enable(8),L.premultipliedAlpha&&a.enable(9),L.shadowMapEnabled&&a.enable(10),L.doubleSided&&a.enable(11),L.flipSided&&a.enable(12),L.useDepthPacking&&a.enable(13),L.dithering&&a.enable(14),L.transmission&&a.enable(15),L.sheen&&a.enable(16),L.opaque&&a.enable(17),L.pointsUvs&&a.enable(18),L.decodeVideoTexture&&a.enable(19),L.decodeVideoTextureEmissive&&a.enable(20),L.alphaToCoverage&&a.enable(21),L.numLightProbeGrids>0&&a.enable(22),L.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function N(v){let L=d[v.type],F;if(L){let z=Fn[L];F=vh.clone(z.uniforms)}else F=v.uniforms;return F}function T(v,L){let F=f.get(L);return F!==void 0?++F.usedTimes:(F=new v0(n,L,v,s),c.push(F),f.set(L,F)),F}function E(v){if(--v.usedTimes===0){let L=c.indexOf(v);c[L]=c[c.length-1],c.pop(),f.delete(v.cacheKey),v.destroy()}}function I(v){o.remove(v)}function B(){o.dispose()}return{getParameters:w,getProgramCacheKey:m,getUniforms:N,acquireProgram:T,releaseProgram:E,releaseShaderCache:I,programs:c,dispose:B}}function b0(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:s,dispose:r}}function w0(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.materialVariant!==t.materialVariant?n.materialVariant-t.materialVariant:n.z!==t.z?n.z-t.z:n.id-t.id}function zh(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function kh(){let n=[],t=0,e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function a(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function o(u,d,g,w,m,h){let C=n[t];return C===void 0?(C={id:u.id,object:u,geometry:d,material:g,materialVariant:a(u),groupOrder:w,renderOrder:u.renderOrder,z:m,group:h},n[t]=C):(C.id=u.id,C.object=u,C.geometry=d,C.material=g,C.materialVariant=a(u),C.groupOrder=w,C.renderOrder=u.renderOrder,C.z=m,C.group=h),t++,C}function l(u,d,g,w,m,h,C){C.reversedDepth===!0&&(m=-m);let N=o(u,d,g,w,m,h);g.transmission>0?i.push(N):g.transparent===!0?s.push(N):e.push(N)}function c(u,d,g,w,m,h){let C=o(u,d,g,w,m,h);g.transmission>0?i.unshift(C):g.transparent===!0?s.unshift(C):e.unshift(C)}function f(u,d){e.length>1&&e.sort(u||w0),i.length>1&&i.sort(d||zh),s.length>1&&s.sort(d||zh)}function p(){for(let u=t,d=n.length;u<d;u++){let g=n[u];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:p,sort:f}}function T0(){let n=new WeakMap;function t(i,s){let r=n.get(i),a;return r===void 0?(a=new kh,n.set(i,[a])):s>=r.length?(a=new kh,r.push(a)):a=r[s],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function A0(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new j,color:new $t};break;case"SpotLight":e={position:new j,direction:new j,color:new $t,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new j,color:new $t,distance:0,decay:0};break;case"HemisphereLight":e={direction:new j,skyColor:new $t,groundColor:new $t};break;case"RectAreaLight":e={color:new $t,position:new j,halfWidth:new j,halfHeight:new j};break}return n[t.id]=e,e}}}function E0(){let n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}var C0=0;function R0(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function P0(n){let t=new A0,e=E0(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new j);let s=new j,r=new oe,a=new oe;function o(c){let f=0,p=0,u=0;for(let q=0;q<9;q++)i.probe[q].set(0,0,0);let d=0,g=0,w=0,m=0,h=0,C=0,N=0,T=0,E=0,I=0,B=0,v=0,L=0,F=0;c.sort(R0);for(let q=0,Z=c.length;q<Z;q++){let k=c[q],Y=k.color,y=k.intensity,_=k.distance,M=null;if(k.shadow&&k.shadow.map&&(k.shadow.map.texture.format===fi?M=k.shadow.map.texture:M=k.shadow.map.depthTexture||k.shadow.map.texture),k.isAmbientLight)f+=Y.r*y,p+=Y.g*y,u+=Y.b*y;else if(k.isLightProbe){for(let b=0;b<9;b++)i.probe[b].addScaledVector(k.sh.coefficients[b],y);F++}else if(k.isSunLight){let b=t.get(k);if(b.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){let A=k.shadow,R=e.get(k);R.shadowIntensity=A.intensity,R.shadowBias=A.bias,R.shadowNormalBias=A.normalBias,R.shadowRadius=A.radius,R.shadowMapSize.copy(A.mapSize).multiply(A.getFrameExtents()),i.sunShadow[g]=R,i.sunShadowMap[g]=M;let W=A.getViewportCount();for(let lt=0;lt<W;lt++)i.sunShadowMatrix[w+lt]=A.getMatrix(lt),i.sunShadowCascade[w+lt]=A._cascadeData[lt];w+=W,g++}i.sun[d]=b,d++}else if(k.isDirectionalLight){let b=t.get(k);if(b.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){let A=k.shadow,R=e.get(k);R.shadowIntensity=A.intensity,R.shadowBias=A.bias,R.shadowNormalBias=A.normalBias,R.shadowRadius=A.radius,R.shadowMapSize=A.mapSize,i.directionalShadow[m]=R,i.directionalShadowMap[m]=M,i.directionalShadowMatrix[m]=k.shadow.matrix,E++}i.directional[m]=b,m++}else if(k.isSpotLight){let b=t.get(k);b.position.setFromMatrixPosition(k.matrixWorld),b.color.copy(Y).multiplyScalar(y),b.distance=_,b.coneCos=Math.cos(k.angle),b.penumbraCos=Math.cos(k.angle*(1-k.penumbra)),b.decay=k.decay,i.spot[C]=b;let A=k.shadow;if(k.map&&(i.spotLightMap[v]=k.map,v++,A.updateMatrices(k),k.castShadow&&L++),i.spotLightMatrix[C]=A.matrix,k.castShadow){let R=e.get(k);R.shadowIntensity=A.intensity,R.shadowBias=A.bias,R.shadowNormalBias=A.normalBias,R.shadowRadius=A.radius,R.shadowMapSize=A.mapSize,i.spotShadow[C]=R,i.spotShadowMap[C]=M,B++}C++}else if(k.isRectAreaLight){let b=t.get(k);b.color.copy(Y).multiplyScalar(y),b.halfWidth.set(k.width*.5,0,0),b.halfHeight.set(0,k.height*.5,0),i.rectArea[N]=b,N++}else if(k.isPointLight){let b=t.get(k);if(b.color.copy(k.color).multiplyScalar(k.intensity),b.distance=k.distance,b.decay=k.decay,k.castShadow){let A=k.shadow,R=e.get(k);R.shadowIntensity=A.intensity,R.shadowBias=A.bias,R.shadowNormalBias=A.normalBias,R.shadowRadius=A.radius,R.shadowMapSize=A.mapSize,R.shadowCameraNear=A.camera.near,R.shadowCameraFar=A.camera.far,i.pointShadow[h]=R,i.pointShadowMap[h]=M,i.pointShadowMatrix[h]=k.shadow.matrix,I++}i.point[h]=b,h++}else if(k.isHemisphereLight){let b=t.get(k);b.skyColor.copy(k.color).multiplyScalar(y),b.groundColor.copy(k.groundColor).multiplyScalar(y),i.hemi[T]=b,T++}}N>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Nt.LTC_FLOAT_1,i.rectAreaLTC2=Nt.LTC_FLOAT_2):(i.rectAreaLTC1=Nt.LTC_HALF_1,i.rectAreaLTC2=Nt.LTC_HALF_2)),i.ambient[0]=f,i.ambient[1]=p,i.ambient[2]=u;let z=i.hash;(z.sunLength!==d||z.directionalLength!==m||z.pointLength!==h||z.spotLength!==C||z.rectAreaLength!==N||z.hemiLength!==T||z.numSunShadows!==g||z.numDirectionalShadows!==E||z.numPointShadows!==I||z.numSpotShadows!==B||z.numSpotMaps!==v||z.numLightProbes!==F)&&(i.sun.length=d,i.directional.length=m,i.spot.length=C,i.rectArea.length=N,i.point.length=h,i.hemi.length=T,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=w,i.sunShadowCascade.length=w,i.directionalShadow.length=E,i.directionalShadowMap.length=E,i.directionalShadowMatrix.length=E,i.pointShadow.length=I,i.pointShadowMap.length=I,i.pointShadowMatrix.length=I,i.spotShadow.length=B,i.spotShadowMap.length=B,i.spotLightMatrix.length=B+v-L,i.spotLightMap.length=v,i.numSpotLightShadowsWithMaps=L,i.numLightProbes=F,z.sunLength=d,z.directionalLength=m,z.pointLength=h,z.spotLength=C,z.rectAreaLength=N,z.hemiLength=T,z.numSunShadows=g,z.numDirectionalShadows=E,z.numPointShadows=I,z.numSpotShadows=B,z.numSpotMaps=v,z.numLightProbes=F,i.version=C0++)}function l(c,f){let p=0,u=0,d=0,g=0,w=0,m=0,h=f.matrixWorldInverse;for(let C=0,N=c.length;C<N;C++){let T=c[C];if(T.isSunLight){let E=i.sun[p];E.direction.setFromMatrixPosition(T.matrixWorld),E.direction.transformDirection(h),p++}else if(T.isDirectionalLight){let E=i.directional[u];E.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(h),u++}else if(T.isSpotLight){let E=i.spot[g];E.position.setFromMatrixPosition(T.matrixWorld),E.position.applyMatrix4(h),E.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(h),g++}else if(T.isRectAreaLight){let E=i.rectArea[w];E.position.setFromMatrixPosition(T.matrixWorld),E.position.applyMatrix4(h),a.identity(),r.copy(T.matrixWorld),r.premultiply(h),a.extractRotation(r),E.halfWidth.set(T.width*.5,0,0),E.halfHeight.set(0,T.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),w++}else if(T.isPointLight){let E=i.point[d];E.position.setFromMatrixPosition(T.matrixWorld),E.position.applyMatrix4(h),d++}else if(T.isHemisphereLight){let E=i.hemi[m];E.direction.setFromMatrixPosition(T.matrixWorld),E.direction.transformDirection(h),m++}}}return{setup:o,setupView:l,state:i}}function Vh(n){let t=new P0(n),e=[],i=[],s=[];function r(u){p.camera=u,e.length=0,i.length=0,s.length=0}function a(u){e.push(u)}function o(u){i.push(u)}function l(u){s.push(u)}function c(){t.setup(e)}function f(u){t.setupView(e,u)}let p={lightsArray:e,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:p,setupLights:c,setupLightsView:f,pushLight:a,pushShadow:o,pushLightProbeGrid:l}}function I0(n){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Vh(n),t.set(s,[o])):r>=a.length?(o=new Vh(n),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var L0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,N0=`uniform sampler2D shadow_pass;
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
}`,D0=[new j(1,0,0),new j(-1,0,0),new j(0,1,0),new j(0,-1,0),new j(0,0,1),new j(0,0,-1)],U0=[new j(0,-1,0),new j(0,-1,0),new j(0,0,1),new j(0,0,-1),new j(0,-1,0),new j(0,-1,0)],Gh=new oe,dr=new j,ql=new j;function F0(n,t,e){let i=new as,s=new ie,r=new ie,a=new be,o=new us,l=new fa,c={},f=e.maxTextureSize,p={[li]:$e,[$e]:li,[nn]:nn},u=new Ue({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ie},radius:{value:4}},vertexShader:L0,fragmentShader:N0}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let g=new Fe;g.setAttribute("position",new Se(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let w=new De(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ci;let h=this.type;this.render=function(I,B,v){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||I.length===0)return;this.type===Dc&&(Yt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ci);let L=n.getRenderTarget(),F=n.getActiveCubeFace(),z=n.getActiveMipmapLevel(),q=n.state;q.setBlending(Nn),q.buffers.depth.getReversed()===!0?q.buffers.color.setClear(0,0,0,0):q.buffers.color.setClear(1,1,1,1),q.buffers.depth.setTest(!0),q.setScissorTest(!1);let Z=h!==this.type;Z&&B.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(Y=>Y.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,Y=I.length;k<Y;k++){let y=I[k],_=y.shadow;if(_===void 0){Yt("WebGLShadowMap:",y,"has no shadow.");continue}if(_.autoUpdate===!1&&_.needsUpdate===!1)continue;s.copy(_.mapSize);let M=_.getFrameExtents();s.multiply(M),r.copy(_.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(r.x=Math.floor(f/M.x),s.x=r.x*M.x,_.mapSize.x=r.x),s.y>f&&(r.y=Math.floor(f/M.y),s.y=r.y*M.y,_.mapSize.y=r.y));let b=n.state.buffers.depth.getReversed();if(_.camera._reversedDepth=b,_.map===null||Z===!0){if(_.map!==null&&(_.map.depthTexture!==null&&(_.map.depthTexture.dispose(),_.map.depthTexture=null),_.map.dispose()),this.type===fs){if(y.isPointLight){Yt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}_.map=new He(s.x,s.y,{format:fi,type:fn,minFilter:Ge,magFilter:Ge,generateMipmaps:!1}),_.map.texture.name=y.name+".shadowMap",_.map.depthTexture=new Ln(s.x,s.y,un),_.map.depthTexture.name=y.name+".shadowMapDepth",_.map.depthTexture.format=Pn,_.map.depthTexture.compareFunction=null,_.map.depthTexture.minFilter=Ce,_.map.depthTexture.magFilter=Ce}else y.isPointLight?(_.map=new yo(s.x),_.map.depthTexture=new ha(s.x,An)):(_.map=new He(s.x,s.y),_.map.depthTexture=new Ln(s.x,s.y,An)),_.map.depthTexture.name=y.name+".shadowMap",_.map.depthTexture.format=Pn,this.type===Ci?(_.map.depthTexture.compareFunction=b?go:mo,_.map.depthTexture.minFilter=Ge,_.map.depthTexture.magFilter=Ge):(_.map.depthTexture.compareFunction=null,_.map.depthTexture.minFilter=Ce,_.map.depthTexture.magFilter=Ce);_.camera.updateProjectionMatrix()}_.map.isWebGLCubeRenderTarget!==!0&&(_.map.width!==s.x||_.map.height!==s.y)&&_.map.setSize(s.x,s.y);let A=_.map.isWebGLCubeRenderTarget?6:_.getViewportCount();y.isPointLight!==!0&&_.updateMatrices(y,v);for(let R=0;R<A;R++){let W=_.getCamera(R);if(y.isPointLight){let lt=_.camera,gt=_.matrix,ft=y.distance||lt.far;ft!==lt.far&&(lt.far=ft,lt.updateProjectionMatrix()),dr.setFromMatrixPosition(y.matrixWorld),lt.position.copy(dr),ql.copy(lt.position),ql.add(D0[R]),lt.up.copy(U0[R]),lt.lookAt(ql),lt.updateMatrixWorld(),gt.makeTranslation(-dr.x,-dr.y,-dr.z),Gh.multiplyMatrices(lt.projectionMatrix,lt.matrixWorldInverse),_._frustum.setFromProjectionMatrix(Gh,lt.coordinateSystem,lt.reversedDepth)}if(_.map.isWebGLCubeRenderTarget)n.setRenderTarget(_.map,R),n.clear();else{R===0&&(n.setRenderTarget(_.map),n.clear());let lt=_.getViewport(R);a.set(r.x*lt.x,r.y*lt.y,r.x*lt.z,r.y*lt.w),q.viewport(a)}i=_.getFrustum(R),T(B,v,W,y,this.type)}_.isPointLightShadow!==!0&&this.type===fs&&C(_,v),_.needsUpdate=!1}h=this.type,m.needsUpdate=!1,n.setRenderTarget(L,F,z)};function C(I,B){let v=t.update(w);u.defines.VSM_SAMPLES!==I.blurSamples&&(u.defines.VSM_SAMPLES=I.blurSamples,d.defines.VSM_SAMPLES=I.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),I.mapPass===null?I.mapPass=new He(s.x,s.y,{format:fi,type:fn}):(I.mapPass.width!==I.map.width||I.mapPass.height!==I.map.height)&&I.mapPass.setSize(I.map.width,I.map.height),u.uniforms.shadow_pass.value=I.map.depthTexture,u.uniforms.resolution.value.set(I.map.width,I.map.height),u.uniforms.radius.value=I.radius,n.setRenderTarget(I.mapPass),n.clear(),n.renderBufferDirect(B,null,v,u,w,null),d.uniforms.shadow_pass.value=I.mapPass.texture,d.uniforms.resolution.value.set(I.map.width,I.map.height),d.uniforms.radius.value=I.radius,n.setRenderTarget(I.map),n.clear(),n.renderBufferDirect(B,null,v,d,w,null)}function N(I,B,v,L){let F=null,z=v.isPointLight===!0?I.customDistanceMaterial:I.customDepthMaterial;if(z!==void 0)F=z;else if(F=v.isPointLight===!0?l:o,n.localClippingEnabled&&B.clipShadows===!0&&Array.isArray(B.clippingPlanes)&&B.clippingPlanes.length!==0||B.displacementMap&&B.displacementScale!==0||B.alphaMap&&B.alphaTest>0||B.map&&B.alphaTest>0||B.alphaToCoverage===!0){let q=F.uuid,Z=B.uuid,k=c[q];k===void 0&&(k={},c[q]=k);let Y=k[Z];Y===void 0&&(Y=F.clone(),k[Z]=Y,B.addEventListener("dispose",E)),F=Y}if(F.visible=B.visible,F.wireframe=B.wireframe,L===fs?F.side=B.shadowSide!==null?B.shadowSide:B.side:F.side=B.shadowSide!==null?B.shadowSide:p[B.side],F.alphaMap=B.alphaMap,F.alphaTest=B.alphaToCoverage===!0?.5:B.alphaTest,F.map=B.map,F.clipShadows=B.clipShadows,F.clippingPlanes=B.clippingPlanes,F.clipIntersection=B.clipIntersection,F.displacementMap=B.displacementMap,F.displacementScale=B.displacementScale,F.displacementBias=B.displacementBias,F.wireframeLinewidth=B.wireframeLinewidth,F.linewidth=B.linewidth,v.isPointLight===!0&&F.isMeshDistanceMaterial===!0){let q=n.properties.get(F);q.light=v}return F}function T(I,B,v,L,F){if(I.visible===!1)return;if(I.layers.test(B.layers)&&(I.isMesh||I.isLine||I.isPoints)&&(I.castShadow||I.receiveShadow&&F===fs)&&(!I.frustumCulled||I.intersectsFrustum(i))){I.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,I.matrixWorld);let Z=t.update(I),k=I.material;if(Array.isArray(k)){let Y=Z.groups;for(let y=0,_=Y.length;y<_;y++){let M=Y[y],b=k[M.materialIndex];if(b&&b.visible){let A=N(I,b,L,F);I.onBeforeShadow(n,I,B,v,Z,A,M),n.renderBufferDirect(v,null,Z,A,I,M),I.onAfterShadow(n,I,B,v,Z,A,M)}}}else if(k.visible){let Y=N(I,k,L,F);I.onBeforeShadow(n,I,B,v,Z,Y,null),n.renderBufferDirect(v,null,Z,Y,I,null),I.onAfterShadow(n,I,B,v,Z,Y,null)}}let q=I.children;for(let Z=0,k=q.length;Z<k;Z++)T(q[Z],B,v,L,F)}function E(I){I.target.removeEventListener("dispose",E);for(let v in c){let L=c[v],F=I.target.uuid;F in L&&(L[F].dispose(),delete L[F])}}}function O0(n,t){function e(){let H=!1,Ct=new be,ct=null,At=new be(0,0,0,0);return{setMask:function(Dt){ct!==Dt&&!H&&(n.colorMask(Dt,Dt,Dt,Dt),ct=Dt)},setLocked:function(Dt){H=Dt},setClear:function(Dt,dt,Ht,zt,ye){ye===!0&&(Dt*=zt,dt*=zt,Ht*=zt),Ct.set(Dt,dt,Ht,zt),At.equals(Ct)===!1&&(n.clearColor(Dt,dt,Ht,zt),At.copy(Ct))},reset:function(){H=!1,ct=null,At.set(-1,0,0,0)}}}function i(){let H=!1,Ct=!1,ct=null,At=null,Dt=null;return{setReversed:function(dt){if(Ct!==dt){let Ht=t.get("EXT_clip_control");dt?Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.ZERO_TO_ONE_EXT):Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.NEGATIVE_ONE_TO_ONE_EXT),Ct=dt;let zt=Dt;Dt=null,this.setClear(zt)}},getReversed:function(){return Ct},setTest:function(dt){dt?it(n.DEPTH_TEST):Tt(n.DEPTH_TEST)},setMask:function(dt){ct!==dt&&!H&&(n.depthMask(dt),ct=dt)},setFunc:function(dt){if(Ct&&(dt=dh[dt]),At!==dt){switch(dt){case Jr:n.depthFunc(n.NEVER);break;case $r:n.depthFunc(n.ALWAYS);break;case Kr:n.depthFunc(n.LESS);break;case ts:n.depthFunc(n.LEQUAL);break;case Qr:n.depthFunc(n.EQUAL);break;case jr:n.depthFunc(n.GEQUAL);break;case ta:n.depthFunc(n.GREATER);break;case ea:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}At=dt}},setLocked:function(dt){H=dt},setClear:function(dt){Dt!==dt&&(Dt=dt,Ct&&(dt=1-dt),n.clearDepth(dt))},reset:function(){H=!1,ct=null,At=null,Dt=null,Ct=!1}}}function s(){let H=!1,Ct=null,ct=null,At=null,Dt=null,dt=null,Ht=null,zt=null,ye=null;return{setTest:function(ue){H||(ue?it(n.STENCIL_TEST):Tt(n.STENCIL_TEST))},setMask:function(ue){Ct!==ue&&!H&&(n.stencilMask(ue),Ct=ue)},setFunc:function(ue,Ke,an){(ct!==ue||At!==Ke||Dt!==an)&&(n.stencilFunc(ue,Ke,an),ct=ue,At=Ke,Dt=an)},setOp:function(ue,Ke,an){(dt!==ue||Ht!==Ke||zt!==an)&&(n.stencilOp(ue,Ke,an),dt=ue,Ht=Ke,zt=an)},setLocked:function(ue){H=ue},setClear:function(ue){ye!==ue&&(n.clearStencil(ue),ye=ue)},reset:function(){H=!1,Ct=null,ct=null,At=null,Dt=null,dt=null,Ht=null,zt=null,ye=null}}}let r=new e,a=new i,o=new s,l=new WeakMap,c=new WeakMap,f={},p={},u={},d=new WeakMap,g=[],w=null,m=!1,h=null,C=null,N=null,T=null,E=null,I=null,B=null,v=new $t(0,0,0),L=0,F=!1,z=null,q=null,Z=null,k=null,Y=null,y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),_=!1,M=0,b=n.getParameter(n.VERSION);b.indexOf("WebGL")!==-1?(M=parseFloat(/^WebGL (\d)/.exec(b)[1]),_=M>=1):b.indexOf("OpenGL ES")!==-1&&(M=parseFloat(/^OpenGL ES (\d)/.exec(b)[1]),_=M>=2);let A=null,R={},W=n.getParameter(n.SCISSOR_BOX),lt=n.getParameter(n.VIEWPORT),gt=new be().fromArray(W),ft=new be().fromArray(lt);function It(H,Ct,ct,At){let Dt=new Uint8Array(4),dt=n.createTexture();n.bindTexture(H,dt),n.texParameteri(H,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(H,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ht=0;Ht<ct;Ht++)H===n.TEXTURE_3D||H===n.TEXTURE_2D_ARRAY?n.texImage3D(Ct,0,n.RGBA,1,1,At,0,n.RGBA,n.UNSIGNED_BYTE,Dt):n.texImage2D(Ct+Ht,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Dt);return dt}let J={};J[n.TEXTURE_2D]=It(n.TEXTURE_2D,n.TEXTURE_2D,1),J[n.TEXTURE_CUBE_MAP]=It(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),J[n.TEXTURE_2D_ARRAY]=It(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),J[n.TEXTURE_3D]=It(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),it(n.DEPTH_TEST),a.setFunc(ts),jt(!1),xe(hl),it(n.CULL_FACE),ne(Nn);function it(H){f[H]!==!0&&(n.enable(H),f[H]=!0)}function Tt(H){f[H]!==!1&&(n.disable(H),f[H]=!1)}function Bt(H,Ct){return u[H]!==Ct?(n.bindFramebuffer(H,Ct),u[H]=Ct,H===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=Ct),H===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=Ct),!0):!1}function Et(H,Ct){let ct=g,At=!1;if(H){ct=d.get(Ct),ct===void 0&&(ct=[],d.set(Ct,ct));let Dt=H.textures;if(ct.length!==Dt.length||ct[0]!==n.COLOR_ATTACHMENT0){for(let dt=0,Ht=Dt.length;dt<Ht;dt++)ct[dt]=n.COLOR_ATTACHMENT0+dt;ct.length=Dt.length,At=!0}}else ct[0]!==n.BACK&&(ct[0]=n.BACK,At=!0);At&&n.drawBuffers(ct)}function Jt(H){return w!==H?(n.useProgram(H),w=H,!0):!1}let ve={[Dn]:n.FUNC_ADD,[Uc]:n.FUNC_SUBTRACT,[Fc]:n.FUNC_REVERSE_SUBTRACT};ve[Oc]=n.MIN,ve[Bc]=n.MAX;let qt={[zc]:n.ZERO,[Ri]:n.ONE,[kc]:n.SRC_COLOR,[pl]:n.SRC_ALPHA,[qc]:n.SRC_ALPHA_SATURATE,[Wc]:n.DST_COLOR,[Gc]:n.DST_ALPHA,[Vc]:n.ONE_MINUS_SRC_COLOR,[ml]:n.ONE_MINUS_SRC_ALPHA,[Xc]:n.ONE_MINUS_DST_COLOR,[Hc]:n.ONE_MINUS_DST_ALPHA,[Yc]:n.CONSTANT_COLOR,[Zc]:n.ONE_MINUS_CONSTANT_COLOR,[Jc]:n.CONSTANT_ALPHA,[$c]:n.ONE_MINUS_CONSTANT_ALPHA};function ne(H,Ct,ct,At,Dt,dt,Ht,zt,ye,ue){if(H===Nn){m===!0&&(Tt(n.BLEND),m=!1);return}if(m===!1&&(it(n.BLEND),m=!0),H!==er){if(H!==h||ue!==F){if((C!==Dn||E!==Dn)&&(n.blendEquation(n.FUNC_ADD),C=Dn,E=Dn),ue)switch(H){case ds:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ul:n.blendFunc(n.ONE,n.ONE);break;case fl:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case dl:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Zt("WebGLState: Invalid blending: ",H);break}else switch(H){case ds:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ul:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case fl:Zt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case dl:Zt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Zt("WebGLState: Invalid blending: ",H);break}N=null,T=null,I=null,B=null,v.set(0,0,0),L=0,h=H,F=ue}return}Dt=Dt||Ct,dt=dt||ct,Ht=Ht||At,(Ct!==C||Dt!==E)&&(n.blendEquationSeparate(ve[Ct],ve[Dt]),C=Ct,E=Dt),(ct!==N||At!==T||dt!==I||Ht!==B)&&(n.blendFuncSeparate(qt[ct],qt[At],qt[dt],qt[Ht]),N=ct,T=At,I=dt,B=Ht),(zt.equals(v)===!1||ye!==L)&&(n.blendColor(zt.r,zt.g,zt.b,ye),v.copy(zt),L=ye),h=H,F=!1}function ce(H,Ct){H.side===nn?Tt(n.CULL_FACE):it(n.CULL_FACE);let ct=H.side===$e;Ct&&(ct=!ct),jt(ct),H.blending===ds&&H.transparent===!1?ne(Nn):ne(H.blending,H.blendEquation,H.blendSrc,H.blendDst,H.blendEquationAlpha,H.blendSrcAlpha,H.blendDstAlpha,H.blendColor,H.blendAlpha,H.premultipliedAlpha),a.setFunc(H.depthFunc),a.setTest(H.depthTest),a.setMask(H.depthWrite),r.setMask(H.colorWrite);let At=H.stencilWrite;o.setTest(At),At&&(o.setMask(H.stencilWriteMask),o.setFunc(H.stencilFunc,H.stencilRef,H.stencilFuncMask),o.setOp(H.stencilFail,H.stencilZFail,H.stencilZPass)),Pe(H.polygonOffset,H.polygonOffsetFactor,H.polygonOffsetUnits),H.alphaToCoverage===!0?it(n.SAMPLE_ALPHA_TO_COVERAGE):Tt(n.SAMPLE_ALPHA_TO_COVERAGE)}function jt(H){z!==H&&(H?n.frontFace(n.CW):n.frontFace(n.CCW),z=H)}function xe(H){H!==Lc?(it(n.CULL_FACE),H!==q&&(H===hl?n.cullFace(n.BACK):H===Nc?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Tt(n.CULL_FACE),q=H}function Ae(H){H!==Z&&(_&&n.lineWidth(H),Z=H)}function Pe(H,Ct,ct){H?(it(n.POLYGON_OFFSET_FILL),(k!==Ct||Y!==ct)&&(k=Ct,Y=ct,a.getReversed()&&(Ct=-Ct),n.polygonOffset(Ct,ct))):Tt(n.POLYGON_OFFSET_FILL)}function Me(H){H?it(n.SCISSOR_TEST):Tt(n.SCISSOR_TEST)}function me(H){H===void 0&&(H=n.TEXTURE0+y-1),A!==H&&(n.activeTexture(H),A=H)}function X(H,Ct,ct){ct===void 0&&(A===null?ct=n.TEXTURE0+y-1:ct=A);let At=R[ct];At===void 0&&(At={type:void 0,texture:void 0},R[ct]=At),(At.type!==H||At.texture!==Ct)&&(A!==ct&&(n.activeTexture(ct),A=ct),n.bindTexture(H,Ct||J[H]),At.type=H,At.texture=Ct)}function ze(){let H=R[A];H!==void 0&&H.type!==void 0&&(n.bindTexture(H.type,null),H.type=void 0,H.texture=void 0)}function pe(){try{n.compressedTexImage2D(...arguments)}catch(H){Zt("WebGLState:",H)}}function P(){try{n.compressedTexImage3D(...arguments)}catch(H){Zt("WebGLState:",H)}}function x(){try{n.texSubImage2D(...arguments)}catch(H){Zt("WebGLState:",H)}}function K(){try{n.texSubImage3D(...arguments)}catch(H){Zt("WebGLState:",H)}}function nt(){try{n.compressedTexSubImage2D(...arguments)}catch(H){Zt("WebGLState:",H)}}function ot(){try{n.compressedTexSubImage3D(...arguments)}catch(H){Zt("WebGLState:",H)}}function St(){try{n.texStorage2D(...arguments)}catch(H){Zt("WebGLState:",H)}}function mt(){try{n.texStorage3D(...arguments)}catch(H){Zt("WebGLState:",H)}}function rt(){try{n.texImage2D(...arguments)}catch(H){Zt("WebGLState:",H)}}function ut(){try{n.texImage3D(...arguments)}catch(H){Zt("WebGLState:",H)}}function yt(H){return p[H]!==void 0?p[H]:n.getParameter(H)}function Ft(H,Ct){p[H]!==Ct&&(n.pixelStorei(H,Ct),p[H]=Ct)}function Rt(H){gt.equals(H)===!1&&(n.scissor(H.x,H.y,H.z,H.w),gt.copy(H))}function _t(H){ft.equals(H)===!1&&(n.viewport(H.x,H.y,H.z,H.w),ft.copy(H))}function Vt(H,Ct){let ct=c.get(Ct);ct===void 0&&(ct=new WeakMap,c.set(Ct,ct));let At=ct.get(H);At===void 0&&(At=n.getUniformBlockIndex(Ct,H.name),ct.set(H,At))}function Xt(H,Ct){let At=c.get(Ct).get(H);l.get(Ct)!==At&&(n.uniformBlockBinding(Ct,At,H.__bindingPointIndex),l.set(Ct,At))}function Kt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),f={},p={},A=null,R={},u={},d=new WeakMap,g=[],w=null,m=!1,h=null,C=null,N=null,T=null,E=null,I=null,B=null,v=new $t(0,0,0),L=0,F=!1,z=null,q=null,Z=null,k=null,Y=null,gt.set(0,0,n.canvas.width,n.canvas.height),ft.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:it,disable:Tt,bindFramebuffer:Bt,drawBuffers:Et,useProgram:Jt,setBlending:ne,setMaterial:ce,setFlipSided:jt,setCullFace:xe,setLineWidth:Ae,setPolygonOffset:Pe,setScissorTest:Me,activeTexture:me,bindTexture:X,unbindTexture:ze,compressedTexImage2D:pe,compressedTexImage3D:P,texImage2D:rt,texImage3D:ut,pixelStorei:Ft,getParameter:yt,updateUBOMapping:Vt,uniformBlockBinding:Xt,texStorage2D:St,texStorage3D:mt,texSubImage2D:x,texSubImage3D:K,compressedTexSubImage2D:nt,compressedTexSubImage3D:ot,scissor:Rt,viewport:_t,reset:Kt}}function B0(n,t,e,i,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ie,f=new WeakMap,p=new Set,u,d=new WeakMap,g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function w(P,x){return g?new OffscreenCanvas(P,x):Os("canvas")}function m(P,x,K){let nt=1,ot=pe(P);if((ot.width>K||ot.height>K)&&(nt=K/Math.max(ot.width,ot.height)),nt<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let St=Math.floor(nt*ot.width),mt=Math.floor(nt*ot.height);u===void 0&&(u=w(St,mt));let rt=x?w(St,mt):u;return rt.width=St,rt.height=mt,rt.getContext("2d").drawImage(P,0,0,St,mt),Yt("WebGLRenderer: Texture has been resized from ("+ot.width+"x"+ot.height+") to ("+St+"x"+mt+")."),rt}else return"data"in P&&Yt("WebGLRenderer: Image in DataTexture is too big ("+ot.width+"x"+ot.height+")."),P;return P}function h(P){return P.generateMipmaps}function C(P){n.generateMipmap(P)}function N(P){return P.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?n.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function T(P,x,K,nt,ot,St=!1){if(P!==null){if(n[P]!==void 0)return n[P];Yt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let mt;nt&&(mt=t.get("EXT_texture_norm16"),mt||Yt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let rt=x;if(x===n.RED&&(K===n.FLOAT&&(rt=n.R32F),K===n.HALF_FLOAT&&(rt=n.R16F),K===n.UNSIGNED_BYTE&&(rt=n.R8),K===n.UNSIGNED_SHORT&&mt&&(rt=mt.R16_EXT),K===n.SHORT&&mt&&(rt=mt.R16_SNORM_EXT)),x===n.RED_INTEGER&&(K===n.UNSIGNED_BYTE&&(rt=n.R8UI),K===n.UNSIGNED_SHORT&&(rt=n.R16UI),K===n.UNSIGNED_INT&&(rt=n.R32UI),K===n.BYTE&&(rt=n.R8I),K===n.SHORT&&(rt=n.R16I),K===n.INT&&(rt=n.R32I)),x===n.RG&&(K===n.FLOAT&&(rt=n.RG32F),K===n.HALF_FLOAT&&(rt=n.RG16F),K===n.UNSIGNED_BYTE&&(rt=n.RG8),K===n.UNSIGNED_SHORT&&mt&&(rt=mt.RG16_EXT),K===n.SHORT&&mt&&(rt=mt.RG16_SNORM_EXT)),x===n.RG_INTEGER&&(K===n.UNSIGNED_BYTE&&(rt=n.RG8UI),K===n.UNSIGNED_SHORT&&(rt=n.RG16UI),K===n.UNSIGNED_INT&&(rt=n.RG32UI),K===n.BYTE&&(rt=n.RG8I),K===n.SHORT&&(rt=n.RG16I),K===n.INT&&(rt=n.RG32I)),x===n.RGB_INTEGER&&(K===n.UNSIGNED_BYTE&&(rt=n.RGB8UI),K===n.UNSIGNED_SHORT&&(rt=n.RGB16UI),K===n.UNSIGNED_INT&&(rt=n.RGB32UI),K===n.BYTE&&(rt=n.RGB8I),K===n.SHORT&&(rt=n.RGB16I),K===n.INT&&(rt=n.RGB32I)),x===n.RGBA_INTEGER&&(K===n.UNSIGNED_BYTE&&(rt=n.RGBA8UI),K===n.UNSIGNED_SHORT&&(rt=n.RGBA16UI),K===n.UNSIGNED_INT&&(rt=n.RGBA32UI),K===n.BYTE&&(rt=n.RGBA8I),K===n.SHORT&&(rt=n.RGBA16I),K===n.INT&&(rt=n.RGBA32I)),x===n.RGB&&(K===n.UNSIGNED_SHORT&&mt&&(rt=mt.RGB16_EXT),K===n.SHORT&&mt&&(rt=mt.RGB16_SNORM_EXT),K===n.UNSIGNED_INT_5_9_9_9_REV&&(rt=n.RGB9_E5),K===n.UNSIGNED_INT_10F_11F_11F_REV&&(rt=n.R11F_G11F_B10F)),x===n.RGBA){let ut=St?Fs:ae.getTransfer(ot);K===n.FLOAT&&(rt=n.RGBA32F),K===n.HALF_FLOAT&&(rt=n.RGBA16F),K===n.UNSIGNED_BYTE&&(rt=ut===ge?n.SRGB8_ALPHA8:n.RGBA8),K===n.UNSIGNED_SHORT&&mt&&(rt=mt.RGBA16_EXT),K===n.SHORT&&mt&&(rt=mt.RGBA16_SNORM_EXT),K===n.UNSIGNED_SHORT_4_4_4_4&&(rt=n.RGBA4),K===n.UNSIGNED_SHORT_5_5_5_1&&(rt=n.RGB5_A1)}return(rt===n.R16F||rt===n.R32F||rt===n.RG16F||rt===n.RG32F||rt===n.RGBA16F||rt===n.RGBA32F)&&t.get("EXT_color_buffer_float"),rt}function E(P,x){let K;return P?x===null||x===An||x===ms?K=n.DEPTH24_STENCIL8:x===un?K=n.DEPTH32F_STENCIL8:x===ps&&(K=n.DEPTH24_STENCIL8,Yt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===An||x===ms?K=n.DEPTH_COMPONENT24:x===un?K=n.DEPTH_COMPONENT32F:x===ps&&(K=n.DEPTH_COMPONENT16),K}function I(P,x){return h(P)===!0||P.isFramebufferTexture&&P.minFilter!==Ce&&P.minFilter!==Ge?Math.log2(Math.max(x.width,x.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?x.mipmaps.length:1}function B(P){let x=P.target;x.removeEventListener("dispose",B),L(x),x.isVideoTexture&&f.delete(x),x.isHTMLTexture&&p.delete(x)}function v(P){let x=P.target;x.removeEventListener("dispose",v),z(x)}function L(P){let x=i.get(P);if(x.__webglInit===void 0)return;let K=P.source,nt=d.get(K);if(nt){let ot=nt[x.__cacheKey];ot.usedTimes--,ot.usedTimes===0&&F(P),Object.keys(nt).length===0&&d.delete(K)}i.remove(P)}function F(P){let x=i.get(P);n.deleteTexture(x.__webglTexture);let K=P.source,nt=d.get(K);delete nt[x.__cacheKey],a.memory.textures--}function z(P){let x=i.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),i.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let nt=0;nt<6;nt++){if(Array.isArray(x.__webglFramebuffer[nt]))for(let ot=0;ot<x.__webglFramebuffer[nt].length;ot++)n.deleteFramebuffer(x.__webglFramebuffer[nt][ot]);else n.deleteFramebuffer(x.__webglFramebuffer[nt]);x.__webglDepthbuffer&&n.deleteRenderbuffer(x.__webglDepthbuffer[nt])}else{if(Array.isArray(x.__webglFramebuffer))for(let nt=0;nt<x.__webglFramebuffer.length;nt++)n.deleteFramebuffer(x.__webglFramebuffer[nt]);else n.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&n.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&n.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let nt=0;nt<x.__webglColorRenderbuffer.length;nt++)x.__webglColorRenderbuffer[nt]&&n.deleteRenderbuffer(x.__webglColorRenderbuffer[nt]);x.__webglDepthRenderbuffer&&n.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let K=P.textures;for(let nt=0,ot=K.length;nt<ot;nt++){let St=i.get(K[nt]);St.__webglTexture&&(n.deleteTexture(St.__webglTexture),a.memory.textures--),i.remove(K[nt])}i.remove(P)}let q=0;function Z(){q=0}function k(){return q}function Y(P){q=P}function y(){let P=q;return P>=s.maxTextures&&Yt("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+s.maxTextures),q+=1,P}function _(P){let x=[];return x.push(P.wrapS),x.push(P.wrapT),x.push(P.wrapR||0),x.push(P.magFilter),x.push(P.minFilter),x.push(P.anisotropy),x.push(P.internalFormat),x.push(P.format),x.push(P.type),x.push(P.generateMipmaps),x.push(P.premultiplyAlpha),x.push(P.flipY),x.push(P.unpackAlignment),x.push(P.colorSpace),x.join()}function M(P,x){let K=i.get(P);if(P.isVideoTexture&&X(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&K.__version!==P.version){let nt=P.image;if(nt===null)Yt("WebGLRenderer: Texture marked for update but no image data found.");else if(nt.complete===!1)Yt("WebGLRenderer: Texture marked for update but image is incomplete");else{Tt(K,P,x);return}}else P.isExternalTexture&&(K.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(n.TEXTURE_2D,K.__webglTexture,n.TEXTURE0+x)}function b(P,x){let K=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&K.__version!==P.version){Tt(K,P,x);return}else P.isExternalTexture&&(K.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(n.TEXTURE_2D_ARRAY,K.__webglTexture,n.TEXTURE0+x)}function A(P,x){let K=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&K.__version!==P.version){Tt(K,P,x);return}e.bindTexture(n.TEXTURE_3D,K.__webglTexture,n.TEXTURE0+x)}function R(P,x){let K=i.get(P);if(P.isCubeDepthTexture!==!0&&P.version>0&&K.__version!==P.version){Bt(K,P,x);return}e.bindTexture(n.TEXTURE_CUBE_MAP,K.__webglTexture,n.TEXTURE0+x)}let W={[na]:n.REPEAT,[Rn]:n.CLAMP_TO_EDGE,[ia]:n.MIRRORED_REPEAT},lt={[Ce]:n.NEAREST,[jc]:n.NEAREST_MIPMAP_NEAREST,[ir]:n.NEAREST_MIPMAP_LINEAR,[Ge]:n.LINEAR,[Pa]:n.LINEAR_MIPMAP_NEAREST,[hi]:n.LINEAR_MIPMAP_LINEAR},gt={[ih]:n.NEVER,[lh]:n.ALWAYS,[sh]:n.LESS,[mo]:n.LEQUAL,[rh]:n.EQUAL,[go]:n.GEQUAL,[ah]:n.GREATER,[oh]:n.NOTEQUAL};function ft(P,x){if(x.type===un&&t.has("OES_texture_float_linear")===!1&&(x.magFilter===Ge||x.magFilter===Pa||x.magFilter===ir||x.magFilter===hi||x.minFilter===Ge||x.minFilter===Pa||x.minFilter===ir||x.minFilter===hi)&&Yt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(P,n.TEXTURE_WRAP_S,W[x.wrapS]),n.texParameteri(P,n.TEXTURE_WRAP_T,W[x.wrapT]),(P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY)&&n.texParameteri(P,n.TEXTURE_WRAP_R,W[x.wrapR]),n.texParameteri(P,n.TEXTURE_MAG_FILTER,lt[x.magFilter]),n.texParameteri(P,n.TEXTURE_MIN_FILTER,lt[x.minFilter]),x.compareFunction&&(n.texParameteri(P,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(P,n.TEXTURE_COMPARE_FUNC,gt[x.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===Ce||x.minFilter!==ir&&x.minFilter!==hi||x.type===un&&t.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||i.get(x).__currentAnisotropy){let K=t.get("EXT_texture_filter_anisotropic");n.texParameterf(P,K.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),i.get(x).__currentAnisotropy=x.anisotropy}}}function It(P,x){let K=!1;P.__webglInit===void 0&&(P.__webglInit=!0,x.addEventListener("dispose",B));let nt=x.source,ot=d.get(nt);ot===void 0&&(ot={},d.set(nt,ot));let St=_(x);if(St!==P.__cacheKey){ot[St]===void 0&&(ot[St]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,K=!0),ot[St].usedTimes++;let mt=ot[P.__cacheKey];mt!==void 0&&(ot[P.__cacheKey].usedTimes--,mt.usedTimes===0&&F(x)),P.__cacheKey=St,P.__webglTexture=ot[St].texture}return K}function J(P,x,K){return Math.floor(Math.floor(P/K)/x)}function it(P,x,K,nt){let St=P.updateRanges;if(St.length===0)e.texSubImage2D(n.TEXTURE_2D,0,0,0,x.width,x.height,K,nt,x.data);else{St.sort((Ft,Rt)=>Ft.start-Rt.start);let mt=0;for(let Ft=1;Ft<St.length;Ft++){let Rt=St[mt],_t=St[Ft],Vt=Rt.start+Rt.count,Xt=J(_t.start,x.width,4),Kt=J(Rt.start,x.width,4);_t.start<=Vt+1&&Xt===Kt&&J(_t.start+_t.count-1,x.width,4)===Xt?Rt.count=Math.max(Rt.count,_t.start+_t.count-Rt.start):(++mt,St[mt]=_t)}St.length=mt+1;let rt=e.getParameter(n.UNPACK_ROW_LENGTH),ut=e.getParameter(n.UNPACK_SKIP_PIXELS),yt=e.getParameter(n.UNPACK_SKIP_ROWS);e.pixelStorei(n.UNPACK_ROW_LENGTH,x.width);for(let Ft=0,Rt=St.length;Ft<Rt;Ft++){let _t=St[Ft],Vt=Math.floor(_t.start/4),Xt=Math.ceil(_t.count/4),Kt=Vt%x.width,H=Math.floor(Vt/x.width),Ct=Xt,ct=1;e.pixelStorei(n.UNPACK_SKIP_PIXELS,Kt),e.pixelStorei(n.UNPACK_SKIP_ROWS,H),e.texSubImage2D(n.TEXTURE_2D,0,Kt,H,Ct,ct,K,nt,x.data)}P.clearUpdateRanges(),e.pixelStorei(n.UNPACK_ROW_LENGTH,rt),e.pixelStorei(n.UNPACK_SKIP_PIXELS,ut),e.pixelStorei(n.UNPACK_SKIP_ROWS,yt)}}function Tt(P,x,K){let nt=n.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(nt=n.TEXTURE_2D_ARRAY),x.isData3DTexture&&(nt=n.TEXTURE_3D);let ot=It(P,x),St=x.source;e.bindTexture(nt,P.__webglTexture,n.TEXTURE0+K);let mt=i.get(St);if(St.version!==mt.__version||ot===!0){if(e.activeTexture(n.TEXTURE0+K),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let ct=ae.getPrimaries(ae.workingColorSpace),At=x.colorSpace===Zn?null:ae.getPrimaries(x.colorSpace),Dt=x.colorSpace===Zn||ct===At?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Dt)}e.pixelStorei(n.UNPACK_ALIGNMENT,x.unpackAlignment);let ut=m(x.image,!1,s.maxTextureSize);ut=ze(x,ut);let yt=r.convert(x.format,x.colorSpace),Ft=r.convert(x.type),Rt=T(x.internalFormat,yt,Ft,x.normalized,x.colorSpace,x.isVideoTexture);ft(nt,x);let _t,Vt=x.mipmaps,Xt=x.isVideoTexture!==!0,Kt=mt.__version===void 0||ot===!0,H=St.dataReady,Ct=I(x,ut);if(x.isDepthTexture)Rt=E(x.format===ui,x.type),Kt&&(Xt?e.texStorage2D(n.TEXTURE_2D,1,Rt,ut.width,ut.height):e.texImage2D(n.TEXTURE_2D,0,Rt,ut.width,ut.height,0,yt,Ft,null));else if(x.isDataTexture)if(Vt.length>0){Xt&&Kt&&e.texStorage2D(n.TEXTURE_2D,Ct,Rt,Vt[0].width,Vt[0].height);for(let ct=0,At=Vt.length;ct<At;ct++)_t=Vt[ct],Xt?H&&e.texSubImage2D(n.TEXTURE_2D,ct,0,0,_t.width,_t.height,yt,Ft,_t.data):e.texImage2D(n.TEXTURE_2D,ct,Rt,_t.width,_t.height,0,yt,Ft,_t.data);x.generateMipmaps=!1}else Xt?(Kt&&e.texStorage2D(n.TEXTURE_2D,Ct,Rt,ut.width,ut.height),H&&it(x,ut,yt,Ft)):e.texImage2D(n.TEXTURE_2D,0,Rt,ut.width,ut.height,0,yt,Ft,ut.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){Xt&&Kt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Ct,Rt,Vt[0].width,Vt[0].height,ut.depth);for(let ct=0,At=Vt.length;ct<At;ct++)if(_t=Vt[ct],x.format!==rn)if(yt!==null)if(Xt){if(H)if(x.layerUpdates.size>0){let Dt=Ul(_t.width,_t.height,x.format,x.type);for(let dt of x.layerUpdates){let Ht=_t.data.subarray(dt*Dt/_t.data.BYTES_PER_ELEMENT,(dt+1)*Dt/_t.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ct,0,0,dt,_t.width,_t.height,1,yt,Ht)}}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ct,0,0,0,_t.width,_t.height,ut.depth,yt,_t.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ct,Rt,_t.width,_t.height,ut.depth,0,_t.data,0,0);else Yt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Xt?H&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,ct,0,0,0,_t.width,_t.height,ut.depth,yt,Ft,_t.data):e.texImage3D(n.TEXTURE_2D_ARRAY,ct,Rt,_t.width,_t.height,ut.depth,0,yt,Ft,_t.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{Xt&&Kt&&e.texStorage2D(n.TEXTURE_2D,Ct,Rt,Vt[0].width,Vt[0].height);for(let ct=0,At=Vt.length;ct<At;ct++)_t=Vt[ct],x.format!==rn?yt!==null?Xt?H&&e.compressedTexSubImage2D(n.TEXTURE_2D,ct,0,0,_t.width,_t.height,yt,_t.data):e.compressedTexImage2D(n.TEXTURE_2D,ct,Rt,_t.width,_t.height,0,_t.data):Yt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Xt?H&&e.texSubImage2D(n.TEXTURE_2D,ct,0,0,_t.width,_t.height,yt,Ft,_t.data):e.texImage2D(n.TEXTURE_2D,ct,Rt,_t.width,_t.height,0,yt,Ft,_t.data)}else if(x.isDataArrayTexture)if(Xt){if(Kt&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Ct,Rt,ut.width,ut.height,ut.depth),H)if(x.layerUpdates.size>0){let ct=Ul(ut.width,ut.height,x.format,x.type);for(let At of x.layerUpdates){let Dt=ut.data.subarray(At*ct/ut.data.BYTES_PER_ELEMENT,(At+1)*ct/ut.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,At,ut.width,ut.height,1,yt,Ft,Dt)}x.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ut.width,ut.height,ut.depth,yt,Ft,ut.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Rt,ut.width,ut.height,ut.depth,0,yt,Ft,ut.data);else if(x.isData3DTexture)Xt?(Kt&&e.texStorage3D(n.TEXTURE_3D,Ct,Rt,ut.width,ut.height,ut.depth),H&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ut.width,ut.height,ut.depth,yt,Ft,ut.data)):e.texImage3D(n.TEXTURE_3D,0,Rt,ut.width,ut.height,ut.depth,0,yt,Ft,ut.data);else if(x.isFramebufferTexture){if(Kt)if(Xt)e.texStorage2D(n.TEXTURE_2D,Ct,Rt,ut.width,ut.height);else{let ct=ut.width,At=ut.height;for(let Dt=0;Dt<Ct;Dt++)e.texImage2D(n.TEXTURE_2D,Dt,Rt,ct,At,0,yt,Ft,null),ct>>=1,At>>=1}}else if(x.isHTMLTexture){if("texElementImage2D"in n){let ct=n.canvas;if(ct.hasAttribute("layoutsubtree")||ct.setAttribute("layoutsubtree","true"),ut.parentNode!==ct){ct.appendChild(ut),p.add(x),ct.onpaint=At=>{let Dt=At.changedElements;for(let dt of p)Dt.includes(dt.image)&&(dt.needsUpdate=!0)},ct.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,ut);else{let Dt=n.RGBA,dt=n.RGBA,Ht=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Dt,dt,Ht,ut)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(Vt.length>0){if(Xt&&Kt){let ct=pe(Vt[0]);e.texStorage2D(n.TEXTURE_2D,Ct,Rt,ct.width,ct.height)}for(let ct=0,At=Vt.length;ct<At;ct++)_t=Vt[ct],Xt?H&&e.texSubImage2D(n.TEXTURE_2D,ct,0,0,yt,Ft,_t):e.texImage2D(n.TEXTURE_2D,ct,Rt,yt,Ft,_t);x.generateMipmaps=!1}else if(Xt){if(Kt){let ct=pe(ut);e.texStorage2D(n.TEXTURE_2D,Ct,Rt,ct.width,ct.height)}H&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,yt,Ft,ut)}else e.texImage2D(n.TEXTURE_2D,0,Rt,yt,Ft,ut);h(x)&&C(nt),mt.__version=St.version,x.onUpdate&&x.onUpdate(x)}P.__version=x.version}function Bt(P,x,K){if(x.image.length!==6)return;let nt=It(P,x),ot=x.source;e.bindTexture(n.TEXTURE_CUBE_MAP,P.__webglTexture,n.TEXTURE0+K);let St=i.get(ot);if(ot.version!==St.__version||nt===!0){e.activeTexture(n.TEXTURE0+K);let mt=ae.getPrimaries(ae.workingColorSpace),rt=x.colorSpace===Zn?null:ae.getPrimaries(x.colorSpace),ut=x.colorSpace===Zn||mt===rt?n.NONE:n.BROWSER_DEFAULT_WEBGL;e.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(n.UNPACK_ALIGNMENT,x.unpackAlignment),e.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ut);let yt=x.isCompressedTexture||x.image[0].isCompressedTexture,Ft=x.image[0]&&x.image[0].isDataTexture,Rt=[];for(let dt=0;dt<6;dt++)!yt&&!Ft?Rt[dt]=m(x.image[dt],!0,s.maxCubemapSize):Rt[dt]=Ft?x.image[dt].image:x.image[dt],Rt[dt]=ze(x,Rt[dt]);let _t=Rt[0],Vt=r.convert(x.format,x.colorSpace),Xt=r.convert(x.type),Kt=T(x.internalFormat,Vt,Xt,x.normalized,x.colorSpace),H=x.isVideoTexture!==!0,Ct=St.__version===void 0||nt===!0,ct=ot.dataReady,At=I(x,_t);ft(n.TEXTURE_CUBE_MAP,x);let Dt;if(yt){H&&Ct&&e.texStorage2D(n.TEXTURE_CUBE_MAP,At,Kt,_t.width,_t.height);for(let dt=0;dt<6;dt++){Dt=Rt[dt].mipmaps;for(let Ht=0;Ht<Dt.length;Ht++){let zt=Dt[Ht];x.format!==rn?Vt!==null?H?ct&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Ht,0,0,zt.width,zt.height,Vt,zt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Ht,Kt,zt.width,zt.height,0,zt.data):Yt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):H?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Ht,0,0,zt.width,zt.height,Vt,Xt,zt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Ht,Kt,zt.width,zt.height,0,Vt,Xt,zt.data)}}}else{if(Dt=x.mipmaps,H&&Ct){Dt.length>0&&At++;let dt=pe(Rt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,At,Kt,dt.width,dt.height)}for(let dt=0;dt<6;dt++)if(Ft){H?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,Rt[dt].width,Rt[dt].height,Vt,Xt,Rt[dt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,Kt,Rt[dt].width,Rt[dt].height,0,Vt,Xt,Rt[dt].data);for(let Ht=0;Ht<Dt.length;Ht++){let ye=Dt[Ht].image[dt].image;H?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Ht+1,0,0,ye.width,ye.height,Vt,Xt,ye.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Ht+1,Kt,ye.width,ye.height,0,Vt,Xt,ye.data)}}else{H?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,Vt,Xt,Rt[dt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,Kt,Vt,Xt,Rt[dt]);for(let Ht=0;Ht<Dt.length;Ht++){let zt=Dt[Ht];H?ct&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Ht+1,0,0,Vt,Xt,zt.image[dt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Ht+1,Kt,Vt,Xt,zt.image[dt])}}}h(x)&&C(n.TEXTURE_CUBE_MAP),St.__version=ot.version,x.onUpdate&&x.onUpdate(x)}P.__version=x.version}function Et(P,x,K,nt,ot,St){let mt=r.convert(K.format,K.colorSpace),rt=r.convert(K.type),ut=T(K.internalFormat,mt,rt,K.normalized,K.colorSpace),yt=i.get(x),Ft=i.get(K);if(Ft.__renderTarget=x,!yt.__hasExternalTextures){let Rt=Math.max(1,x.width>>St),_t=Math.max(1,x.height>>St);ot===n.TEXTURE_3D||ot===n.TEXTURE_2D_ARRAY?e.texImage3D(ot,St,ut,Rt,_t,x.depth,0,mt,rt,null):e.texImage2D(ot,St,ut,Rt,_t,0,mt,rt,null)}e.bindFramebuffer(n.FRAMEBUFFER,P),me(x)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,nt,ot,Ft.__webglTexture,0,Me(x)):(ot===n.TEXTURE_2D||ot>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ot<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,nt,ot,Ft.__webglTexture,St),e.bindFramebuffer(n.FRAMEBUFFER,null)}function Jt(P,x,K){if(n.bindRenderbuffer(n.RENDERBUFFER,P),x.depthBuffer){let nt=x.depthTexture,ot=nt&&nt.isDepthTexture?nt.type:null,St=E(x.stencilBuffer,ot),mt=x.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;me(x)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Me(x),St,x.width,x.height):K?n.renderbufferStorageMultisample(n.RENDERBUFFER,Me(x),St,x.width,x.height):n.renderbufferStorage(n.RENDERBUFFER,St,x.width,x.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,mt,n.RENDERBUFFER,P)}else{let nt=x.textures;for(let ot=0;ot<nt.length;ot++){let St=nt[ot],mt=r.convert(St.format,St.colorSpace),rt=r.convert(St.type),ut=T(St.internalFormat,mt,rt,St.normalized,St.colorSpace);me(x)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Me(x),ut,x.width,x.height):K?n.renderbufferStorageMultisample(n.RENDERBUFFER,Me(x),ut,x.width,x.height):n.renderbufferStorage(n.RENDERBUFFER,ut,x.width,x.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function ve(P,x,K){let nt=x.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(n.FRAMEBUFFER,P),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ot=i.get(x.depthTexture);if(ot.__renderTarget=x,(!ot.__webglTexture||x.depthTexture.image.width!==x.width||x.depthTexture.image.height!==x.height)&&(x.depthTexture.image.width=x.width,x.depthTexture.image.height=x.height,x.depthTexture.needsUpdate=!0),nt){if(ot.__webglInit===void 0&&(ot.__webglInit=!0,x.depthTexture.addEventListener("dispose",B)),ot.__webglTexture===void 0){ot.__webglTexture=n.createTexture(),e.bindTexture(n.TEXTURE_CUBE_MAP,ot.__webglTexture),ft(n.TEXTURE_CUBE_MAP,x.depthTexture);let yt=r.convert(x.depthTexture.format),Ft=r.convert(x.depthTexture.type),Rt;x.depthTexture.format===Pn?Rt=n.DEPTH_COMPONENT24:x.depthTexture.format===ui&&(Rt=n.DEPTH24_STENCIL8);for(let _t=0;_t<6;_t++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,Rt,x.width,x.height,0,yt,Ft,null)}}else M(x.depthTexture,0);let St=ot.__webglTexture,mt=Me(x),rt=nt?n.TEXTURE_CUBE_MAP_POSITIVE_X+K:n.TEXTURE_2D,ut=x.depthTexture.format===ui?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(x.depthTexture.format===Pn)me(x)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ut,rt,St,0,mt):n.framebufferTexture2D(n.FRAMEBUFFER,ut,rt,St,0);else if(x.depthTexture.format===ui)me(x)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ut,rt,St,0,mt):n.framebufferTexture2D(n.FRAMEBUFFER,ut,rt,St,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function qt(P){let x=i.get(P),K=P.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==P.depthTexture){let nt=P.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),nt){let ot=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,nt.removeEventListener("dispose",ot)};nt.addEventListener("dispose",ot),x.__depthDisposeCallback=ot}x.__boundDepthTexture=nt}if(P.depthTexture&&!x.__autoAllocateDepthBuffer)if(K)for(let nt=0;nt<6;nt++)ve(x.__webglFramebuffer[nt],P,nt);else{let nt=P.texture.mipmaps;nt&&nt.length>0?ve(x.__webglFramebuffer[0],P,0):ve(x.__webglFramebuffer,P,0)}else if(K){x.__webglDepthbuffer=[];for(let nt=0;nt<6;nt++)if(e.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer[nt]),x.__webglDepthbuffer[nt]===void 0)x.__webglDepthbuffer[nt]=n.createRenderbuffer(),Jt(x.__webglDepthbuffer[nt],P,!1);else{let ot=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,St=x.__webglDepthbuffer[nt];n.bindRenderbuffer(n.RENDERBUFFER,St),n.framebufferRenderbuffer(n.FRAMEBUFFER,ot,n.RENDERBUFFER,St)}}else{let nt=P.texture.mipmaps;if(nt&&nt.length>0?e.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer[0]):e.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=n.createRenderbuffer(),Jt(x.__webglDepthbuffer,P,!1);else{let ot=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,St=x.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,St),n.framebufferRenderbuffer(n.FRAMEBUFFER,ot,n.RENDERBUFFER,St)}}e.bindFramebuffer(n.FRAMEBUFFER,null)}function ne(P,x,K){let nt=i.get(P);x!==void 0&&Et(nt.__webglFramebuffer,P,P.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),K!==void 0&&qt(P)}function ce(P){let x=P.texture,K=i.get(P),nt=i.get(x);P.addEventListener("dispose",v);let ot=P.textures,St=P.isWebGLCubeRenderTarget===!0,mt=ot.length>1;if(mt||(nt.__webglTexture===void 0&&(nt.__webglTexture=n.createTexture()),nt.__version=x.version,a.memory.textures++),St){K.__webglFramebuffer=[];for(let rt=0;rt<6;rt++)if(x.mipmaps&&x.mipmaps.length>0){K.__webglFramebuffer[rt]=[];for(let ut=0;ut<x.mipmaps.length;ut++)K.__webglFramebuffer[rt][ut]=n.createFramebuffer()}else K.__webglFramebuffer[rt]=n.createFramebuffer()}else{if(x.mipmaps&&x.mipmaps.length>0){K.__webglFramebuffer=[];for(let rt=0;rt<x.mipmaps.length;rt++)K.__webglFramebuffer[rt]=n.createFramebuffer()}else K.__webglFramebuffer=n.createFramebuffer();if(mt)for(let rt=0,ut=ot.length;rt<ut;rt++){let yt=i.get(ot[rt]);yt.__webglTexture===void 0&&(yt.__webglTexture=n.createTexture(),a.memory.textures++)}if(P.samples>0&&me(P)===!1){K.__webglMultisampledFramebuffer=n.createFramebuffer(),K.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,K.__webglMultisampledFramebuffer);for(let rt=0;rt<ot.length;rt++){let ut=ot[rt];K.__webglColorRenderbuffer[rt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,K.__webglColorRenderbuffer[rt]);let yt=r.convert(ut.format,ut.colorSpace),Ft=r.convert(ut.type),Rt=T(ut.internalFormat,yt,Ft,ut.normalized,ut.colorSpace,P.isXRRenderTarget===!0),_t=Me(P);n.renderbufferStorageMultisample(n.RENDERBUFFER,_t,Rt,P.width,P.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+rt,n.RENDERBUFFER,K.__webglColorRenderbuffer[rt])}n.bindRenderbuffer(n.RENDERBUFFER,null),P.depthBuffer&&(K.__webglDepthRenderbuffer=n.createRenderbuffer(),Jt(K.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(St){e.bindTexture(n.TEXTURE_CUBE_MAP,nt.__webglTexture),ft(n.TEXTURE_CUBE_MAP,x);for(let rt=0;rt<6;rt++)if(x.mipmaps&&x.mipmaps.length>0)for(let ut=0;ut<x.mipmaps.length;ut++)Et(K.__webglFramebuffer[rt][ut],P,x,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+rt,ut);else Et(K.__webglFramebuffer[rt],P,x,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0);h(x)&&C(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(mt){for(let rt=0,ut=ot.length;rt<ut;rt++){let yt=ot[rt],Ft=i.get(yt),Rt=n.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(Rt=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(Rt,Ft.__webglTexture),ft(Rt,yt),Et(K.__webglFramebuffer,P,yt,n.COLOR_ATTACHMENT0+rt,Rt,0),h(yt)&&C(Rt)}e.unbindTexture()}else{let rt=n.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(rt=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(rt,nt.__webglTexture),ft(rt,x),x.mipmaps&&x.mipmaps.length>0)for(let ut=0;ut<x.mipmaps.length;ut++)Et(K.__webglFramebuffer[ut],P,x,n.COLOR_ATTACHMENT0,rt,ut);else Et(K.__webglFramebuffer,P,x,n.COLOR_ATTACHMENT0,rt,0);h(x)&&C(rt),e.unbindTexture()}P.depthBuffer&&qt(P)}function jt(P){let x=P.textures;for(let K=0,nt=x.length;K<nt;K++){let ot=x[K];if(h(ot)){let St=N(P),mt=i.get(ot).__webglTexture;e.bindTexture(St,mt),C(St),e.unbindTexture()}}}let xe=[],Ae=[];function Pe(P){if(P.samples>0){if(me(P)===!1){let x=P.textures,K=P.width,nt=P.height,ot=n.COLOR_BUFFER_BIT,St=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,mt=i.get(P),rt=x.length>1;if(rt)for(let yt=0;yt<x.length;yt++)e.bindFramebuffer(n.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,mt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,mt.__webglMultisampledFramebuffer);let ut=P.texture.mipmaps;ut&&ut.length>0?e.bindFramebuffer(n.DRAW_FRAMEBUFFER,mt.__webglFramebuffer[0]):e.bindFramebuffer(n.DRAW_FRAMEBUFFER,mt.__webglFramebuffer);for(let yt=0;yt<x.length;yt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(ot|=n.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(ot|=n.STENCIL_BUFFER_BIT)),rt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,mt.__webglColorRenderbuffer[yt]);let Ft=i.get(x[yt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ft,0)}n.blitFramebuffer(0,0,K,nt,0,0,K,nt,ot,n.NEAREST),l===!0&&(xe.length=0,Ae.length=0,xe.push(n.COLOR_ATTACHMENT0+yt),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&(xe.push(St),Ae.push(St),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Ae)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,xe))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),rt)for(let yt=0;yt<x.length;yt++){e.bindFramebuffer(n.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.RENDERBUFFER,mt.__webglColorRenderbuffer[yt]);let Ft=i.get(x[yt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,mt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.TEXTURE_2D,Ft,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,mt.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&l){let x=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[x])}}}function Me(P){return Math.min(s.maxSamples,P.samples)}function me(P){let x=i.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function X(P){let x=a.render.frame;f.get(P)!==x&&(f.set(P,x),P.update())}function ze(P,x){let K=P.colorSpace,nt=P.format,ot=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||K!==Us&&K!==Zn&&(ae.getTransfer(K)===ge?(nt!==rn||ot!==sn)&&Yt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Zt("WebGLTextures: Unsupported texture color space:",K)),x}function pe(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=y,this.resetTextureUnits=Z,this.getTextureUnits=k,this.setTextureUnits=Y,this.setTexture2D=M,this.setTexture2DArray=b,this.setTexture3D=A,this.setTextureCube=R,this.rebindTextures=ne,this.setupRenderTarget=ce,this.updateRenderTargetMipmap=jt,this.updateMultisampleRenderTarget=Pe,this.setupDepthRenderbuffer=qt,this.setupFrameBufferTexture=Et,this.useMultisampledRTT=me,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function z0(n,t){function e(i,s=Zn){let r,a=ae.getTransfer(s);if(i===sn)return n.UNSIGNED_BYTE;if(i===La)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Na)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Al)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===El)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===wl)return n.BYTE;if(i===Tl)return n.SHORT;if(i===ps)return n.UNSIGNED_SHORT;if(i===Ia)return n.INT;if(i===An)return n.UNSIGNED_INT;if(i===un)return n.FLOAT;if(i===fn)return n.HALF_FLOAT;if(i===Cl)return n.ALPHA;if(i===Rl)return n.RGB;if(i===rn)return n.RGBA;if(i===Pn)return n.DEPTH_COMPONENT;if(i===ui)return n.DEPTH_STENCIL;if(i===Pl)return n.RED;if(i===Da)return n.RED_INTEGER;if(i===fi)return n.RG;if(i===Ua)return n.RG_INTEGER;if(i===Fa)return n.RGBA_INTEGER;if(i===sr||i===rr||i===ar||i===or)if(a===ge)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===sr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===rr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ar)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===or)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===sr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===rr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ar)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===or)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Oa||i===Ba||i===za||i===ka)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Oa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Ba)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===za)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===ka)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Va||i===Ga||i===Ha||i===Wa||i===Xa||i===lr||i===qa)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Va||i===Ga)return a===ge?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Ha)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Wa)return r.COMPRESSED_R11_EAC;if(i===Xa)return r.COMPRESSED_SIGNED_R11_EAC;if(i===lr)return r.COMPRESSED_RG11_EAC;if(i===qa)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Ya||i===Za||i===Ja||i===$a||i===Ka||i===Qa||i===ja||i===to||i===eo||i===no||i===io||i===so||i===ro||i===ao)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Ya)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Za)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ja)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===$a)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ka)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Qa)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ja)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===to)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===eo)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===no)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===io)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===so)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ro)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ao)return a===ge?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===oo||i===lo||i===co)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===oo)return a===ge?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===lo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===co)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===ho||i===uo||i===cr||i===fo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===ho)return r.COMPRESSED_RED_RGTC1_EXT;if(i===uo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===cr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===fo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ms?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}var k0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,V0=`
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

}`,tc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Xs(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Ue({vertexShader:k0,fragmentShader:V0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new De(new Js(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ec=class extends In{constructor(t,e){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,f=null,p=null,u=null,d=null,g=null,w=typeof XRWebGLBinding<"u",m=new tc,h={},C=e.getContextAttributes(),N=null,T=null,E=[],I=[],B=new ie,v=null,L=null,F=new tn;F.viewport=new be;let z=new tn;z.viewport=new be;let q=[F,z],Z=new Ta,k=null,Y=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let it=E[J];return it===void 0&&(it=new ss,E[J]=it),it.getTargetRaySpace()},this.getControllerGrip=function(J){let it=E[J];return it===void 0&&(it=new ss,E[J]=it),it.getGripSpace()},this.getHand=function(J){let it=E[J];return it===void 0&&(it=new ss,E[J]=it),it.getHandSpace()};function y(J){let it=I.indexOf(J.inputSource);if(it===-1)return;let Tt=E[it];Tt!==void 0&&(Tt.update(J.inputSource,J.frame,c||a),Tt.dispatchEvent({type:J.type,data:J.inputSource}))}function _(){s.removeEventListener("select",y),s.removeEventListener("selectstart",y),s.removeEventListener("selectend",y),s.removeEventListener("squeeze",y),s.removeEventListener("squeezestart",y),s.removeEventListener("squeezeend",y),s.removeEventListener("end",_),s.removeEventListener("inputsourceschange",M);for(let J=0;J<E.length;J++){let it=I[J];it!==null&&(I[J]=null,E[J].disconnect(it))}k=null,Y=null,m.reset();for(let J in h)delete h[J];if(t.setRenderTarget(N),d=null,u=null,p=null,s=null,T=null,It.stop(),i.isPresenting=!1,t.setPixelRatio(v),t.setSize(B.width,B.height,!1),L!==null){let J=L.camera;J.fov=L.fov,J.zoom=L.zoom,J.updateProjectionMatrix(),L=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,i.isPresenting===!0&&Yt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){o=J,i.isPresenting===!0&&Yt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return p===null&&w&&(p=new XRWebGLBinding(s,e)),p},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(N=t.getRenderTarget(),s.addEventListener("select",y),s.addEventListener("selectstart",y),s.addEventListener("selectend",y),s.addEventListener("squeeze",y),s.addEventListener("squeezestart",y),s.addEventListener("squeezeend",y),s.addEventListener("end",_),s.addEventListener("inputsourceschange",M),C.xrCompatible!==!0&&await e.makeXRCompatible(),v=t.getPixelRatio(),t.getSize(B),w&&"createProjectionLayer"in XRWebGLBinding.prototype){let Tt=null,Bt=null,Et=null;C.depth&&(Et=C.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Tt=C.stencil?ui:Pn,Bt=C.stencil?ms:An);let Jt={colorFormat:e.RGBA8,depthFormat:Et,scaleFactor:r};p=this.getBinding(),u=p.createProjectionLayer(Jt),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),T=new He(u.textureWidth,u.textureHeight,{format:rn,type:sn,depthTexture:new Ln(u.textureWidth,u.textureHeight,Bt,void 0,void 0,void 0,void 0,void 0,void 0,Tt),stencilBuffer:C.stencil,colorSpace:t.outputColorSpace,samples:C.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Tt={antialias:C.antialias,alpha:!0,depth:C.depth,stencil:C.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,Tt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),T=new He(d.framebufferWidth,d.framebufferHeight,{format:rn,type:sn,colorSpace:t.outputColorSpace,stencilBuffer:C.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),It.setContext(s),It.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function M(J){for(let it=0;it<J.removed.length;it++){let Tt=J.removed[it],Bt=I.indexOf(Tt);Bt>=0&&(I[Bt]=null,E[Bt].disconnect(Tt))}for(let it=0;it<J.added.length;it++){let Tt=J.added[it],Bt=I.indexOf(Tt);if(Bt===-1){for(let Jt=0;Jt<E.length;Jt++)if(Jt>=I.length){I.push(Tt),Bt=Jt;break}else if(I[Jt]===null){I[Jt]=Tt,Bt=Jt;break}if(Bt===-1)break}let Et=E[Bt];Et&&Et.connect(Tt)}}let b=new j,A=new j;function R(J,it,Tt){b.setFromMatrixPosition(it.matrixWorld),A.setFromMatrixPosition(Tt.matrixWorld);let Bt=b.distanceTo(A),Et=it.projectionMatrix.elements,Jt=Tt.projectionMatrix.elements,ve=Et[14]/(Et[10]-1),qt=Et[14]/(Et[10]+1),ne=(Et[9]+1)/Et[5],ce=(Et[9]-1)/Et[5],jt=(Et[8]-1)/Et[0],xe=(Jt[8]+1)/Jt[0],Ae=ve*jt,Pe=ve*xe,Me=Bt/(-jt+xe),me=Me*-jt;if(it.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(me),J.translateZ(Me),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),Et[10]===-1)J.projectionMatrix.copy(it.projectionMatrix),J.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{let X=ve+Me,ze=qt+Me,pe=Ae-me,P=Pe+(Bt-me),x=ne*qt/ze*X,K=ce*qt/ze*X;J.projectionMatrix.makePerspective(pe,P,x,K,X,ze),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function W(J,it){it===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(it.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let it=J.near,Tt=J.far;m.texture!==null&&(m.depthNear>0&&(it=m.depthNear),m.depthFar>0&&(Tt=m.depthFar)),Z.near=z.near=F.near=it,Z.far=z.far=F.far=Tt,(k!==Z.near||Y!==Z.far)&&(s.updateRenderState({depthNear:Z.near,depthFar:Z.far}),k=Z.near,Y=Z.far),Z.layers.mask=J.layers.mask|6,F.layers.mask=Z.layers.mask&-5,z.layers.mask=Z.layers.mask&-3;let Bt=J.parent,Et=Z.cameras;W(Z,Bt);for(let Jt=0;Jt<Et.length;Jt++)W(Et[Jt],Bt);Et.length===2?R(Z,F,z):Z.projectionMatrix.copy(F.projectionMatrix),L===null&&J.isPerspectiveCamera&&(L={camera:J,fov:J.fov,zoom:J.zoom}),lt(J,Z,Bt)};function lt(J,it,Tt){Tt===null?J.matrix.copy(it.matrixWorld):(J.matrix.copy(Tt.matrixWorld),J.matrix.invert(),J.matrix.multiply(it.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(it.projectionMatrix),J.projectionMatrixInverse.copy(it.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=ra*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return Z},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(J){l=J,u!==null&&(u.fixedFoveation=J),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=J)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(Z)},this.getCameraTexture=function(J){return h[J]};let gt=null;function ft(J,it){if(f=it.getViewerPose(c||a),g=it,f!==null){let Tt=f.views;d!==null&&(t.setRenderTargetFramebuffer(T,d.framebuffer),t.setRenderTarget(T));let Bt=!1;Tt.length!==Z.cameras.length&&(Z.cameras.length=0,Bt=!0);for(let qt=0;qt<Tt.length;qt++){let ne=Tt[qt],ce=null;if(d!==null)ce=d.getViewport(ne);else{let xe=p.getViewSubImage(u,ne);ce=xe.viewport,qt===0&&(t.setRenderTargetTextures(T,xe.colorTexture,xe.depthStencilTexture),t.setRenderTarget(T))}let jt=q[qt];jt===void 0&&(jt=new tn,jt.layers.enable(qt),jt.viewport=new be,q[qt]=jt),jt.matrix.fromArray(ne.transform.matrix),jt.matrix.decompose(jt.position,jt.quaternion,jt.scale),jt.projectionMatrix.fromArray(ne.projectionMatrix),jt.projectionMatrixInverse.copy(jt.projectionMatrix).invert(),jt.viewport.set(ce.x,ce.y,ce.width,ce.height),qt===0&&(Z.matrix.copy(jt.matrix),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale)),Bt===!0&&Z.cameras.push(jt)}let Et=s.enabledFeatures;if(Et&&Et.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&w){p=i.getBinding();let qt=p.getDepthInformation(Tt[0]);qt&&qt.isValid&&qt.texture&&m.init(qt,s.renderState)}if(Et&&Et.includes("camera-access")&&w){t.state.unbindTexture(),p=i.getBinding();for(let qt=0;qt<Tt.length;qt++){let ne=Tt[qt].camera;if(ne){let ce=h[ne];ce||(ce=new Xs,h[ne]=ce);let jt=p.getCameraImage(ne);ce.sourceTexture=jt}}}}for(let Tt=0;Tt<E.length;Tt++){let Bt=I[Tt],Et=E[Tt];Bt!==null&&Et!==void 0&&Et.update(Bt,it,c||a)}gt&&gt(J,it),it.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:it}),g=null}let It=new Hh;It.setAnimationLoop(ft),this.setAnimationLoop=function(J){gt=J},this.dispose=function(){}}},G0=new oe,Jh=new Qt;Jh.set(-1,0,0,0,1,0,0,0,1);function H0(n,t){function e(m,h){m.matrixAutoUpdate===!0&&m.updateMatrix(),h.value.copy(m.matrix)}function i(m,h){h.color.getRGB(m.fogColor.value,Ll(n)),h.isFog?(m.fogNear.value=h.near,m.fogFar.value=h.far):h.isFogExp2&&(m.fogDensity.value=h.density)}function s(m,h,C,N,T){h.isNodeMaterial?h.uniformsNeedUpdate=!1:h.isMeshBasicMaterial?r(m,h):h.isMeshLambertMaterial?(r(m,h),h.envMap&&(m.envMapIntensity.value=h.envMapIntensity)):h.isMeshToonMaterial?(r(m,h),p(m,h)):h.isMeshPhongMaterial?(r(m,h),f(m,h),h.envMap&&(m.envMapIntensity.value=h.envMapIntensity)):h.isMeshStandardMaterial?(r(m,h),u(m,h),h.isMeshPhysicalMaterial&&d(m,h,T)):h.isMeshMatcapMaterial?(r(m,h),g(m,h)):h.isMeshDepthMaterial?r(m,h):h.isMeshDistanceMaterial?(r(m,h),w(m,h)):h.isMeshNormalMaterial?r(m,h):h.isLineBasicMaterial?(a(m,h),h.isLineDashedMaterial&&o(m,h)):h.isPointsMaterial?l(m,h,C,N):h.isSpriteMaterial?c(m,h):h.isShadowMaterial?(m.color.value.copy(h.color),m.opacity.value=h.opacity):h.isShaderMaterial&&(h.uniformsNeedUpdate=!1)}function r(m,h){m.opacity.value=h.opacity,h.color&&m.diffuse.value.copy(h.color),h.emissive&&m.emissive.value.copy(h.emissive).multiplyScalar(h.emissiveIntensity),h.map&&(m.map.value=h.map,e(h.map,m.mapTransform)),h.alphaMap&&(m.alphaMap.value=h.alphaMap,e(h.alphaMap,m.alphaMapTransform)),h.bumpMap&&(m.bumpMap.value=h.bumpMap,e(h.bumpMap,m.bumpMapTransform),m.bumpScale.value=h.bumpScale,h.side===$e&&(m.bumpScale.value*=-1)),h.normalMap&&(m.normalMap.value=h.normalMap,e(h.normalMap,m.normalMapTransform),m.normalScale.value.copy(h.normalScale),h.side===$e&&m.normalScale.value.negate()),h.displacementMap&&(m.displacementMap.value=h.displacementMap,e(h.displacementMap,m.displacementMapTransform),m.displacementScale.value=h.displacementScale,m.displacementBias.value=h.displacementBias),h.emissiveMap&&(m.emissiveMap.value=h.emissiveMap,e(h.emissiveMap,m.emissiveMapTransform)),h.specularMap&&(m.specularMap.value=h.specularMap,e(h.specularMap,m.specularMapTransform)),h.alphaTest>0&&(m.alphaTest.value=h.alphaTest);let C=t.get(h),N=C.envMap,T=C.envMapRotation;N&&(m.envMap.value=N,m.envMapRotation.value.setFromMatrix4(G0.makeRotationFromEuler(T)).transpose(),N.isCubeTexture&&N.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Jh),m.reflectivity.value=h.reflectivity,m.ior.value=h.ior,m.refractionRatio.value=h.refractionRatio),h.lightMap&&(m.lightMap.value=h.lightMap,m.lightMapIntensity.value=h.lightMapIntensity,e(h.lightMap,m.lightMapTransform)),h.aoMap&&(m.aoMap.value=h.aoMap,m.aoMapIntensity.value=h.aoMapIntensity,e(h.aoMap,m.aoMapTransform))}function a(m,h){m.diffuse.value.copy(h.color),m.opacity.value=h.opacity,h.map&&(m.map.value=h.map,e(h.map,m.mapTransform))}function o(m,h){m.dashSize.value=h.dashSize,m.totalSize.value=h.dashSize+h.gapSize,m.scale.value=h.scale}function l(m,h,C,N){m.diffuse.value.copy(h.color),m.opacity.value=h.opacity,m.size.value=h.size*C,m.scale.value=N*.5,h.map&&(m.map.value=h.map,e(h.map,m.uvTransform)),h.alphaMap&&(m.alphaMap.value=h.alphaMap,e(h.alphaMap,m.alphaMapTransform)),h.alphaTest>0&&(m.alphaTest.value=h.alphaTest)}function c(m,h){m.diffuse.value.copy(h.color),m.opacity.value=h.opacity,m.rotation.value=h.rotation,h.map&&(m.map.value=h.map,e(h.map,m.mapTransform)),h.alphaMap&&(m.alphaMap.value=h.alphaMap,e(h.alphaMap,m.alphaMapTransform)),h.alphaTest>0&&(m.alphaTest.value=h.alphaTest)}function f(m,h){m.specular.value.copy(h.specular),m.shininess.value=Math.max(h.shininess,1e-4)}function p(m,h){h.gradientMap&&(m.gradientMap.value=h.gradientMap)}function u(m,h){m.metalness.value=h.metalness,h.metalnessMap&&(m.metalnessMap.value=h.metalnessMap,e(h.metalnessMap,m.metalnessMapTransform)),m.roughness.value=h.roughness,h.roughnessMap&&(m.roughnessMap.value=h.roughnessMap,e(h.roughnessMap,m.roughnessMapTransform)),h.envMap&&(m.envMapIntensity.value=h.envMapIntensity)}function d(m,h,C){m.ior.value=h.ior,h.sheen>0&&(m.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),m.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(m.sheenColorMap.value=h.sheenColorMap,e(h.sheenColorMap,m.sheenColorMapTransform)),h.sheenRoughnessMap&&(m.sheenRoughnessMap.value=h.sheenRoughnessMap,e(h.sheenRoughnessMap,m.sheenRoughnessMapTransform))),h.clearcoat>0&&(m.clearcoat.value=h.clearcoat,m.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(m.clearcoatMap.value=h.clearcoatMap,e(h.clearcoatMap,m.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,e(h.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(m.clearcoatNormalMap.value=h.clearcoatNormalMap,e(h.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===$e&&m.clearcoatNormalScale.value.negate())),h.dispersion>0&&(m.dispersion.value=h.dispersion),h.retroreflectivity>0&&(m.retroreflectivity.value=h.retroreflectivity),h.iridescence>0&&(m.iridescence.value=h.iridescence,m.iridescenceIOR.value=h.iridescenceIOR,m.iridescenceThicknessMinimum.value=h.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=h.iridescenceThicknessRange[1],h.iridescenceMap&&(m.iridescenceMap.value=h.iridescenceMap,e(h.iridescenceMap,m.iridescenceMapTransform)),h.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=h.iridescenceThicknessMap,e(h.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),h.transmission>0&&(m.transmission.value=h.transmission,m.transmissionSamplerMap.value=C.texture,m.transmissionSamplerSize.value.set(C.width,C.height),h.transmissionMap&&(m.transmissionMap.value=h.transmissionMap,e(h.transmissionMap,m.transmissionMapTransform)),m.thickness.value=h.thickness,h.thicknessMap&&(m.thicknessMap.value=h.thicknessMap,e(h.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=h.attenuationDistance,m.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(m.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(m.anisotropyMap.value=h.anisotropyMap,e(h.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=h.specularIntensity,m.specularColor.value.copy(h.specularColor),h.specularColorMap&&(m.specularColorMap.value=h.specularColorMap,e(h.specularColorMap,m.specularColorMapTransform)),h.specularIntensityMap&&(m.specularIntensityMap.value=h.specularIntensityMap,e(h.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,h){h.matcap&&(m.matcap.value=h.matcap)}function w(m,h){let C=t.get(h).light;m.referencePosition.value.setFromMatrixPosition(C.matrixWorld),m.nearDistance.value=C.shadow.camera.near,m.farDistance.value=C.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function W0(n,t,e,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(T,E){let I=E.program;i.uniformBlockBinding(T,I)}function c(T,E){let I=s[T.id];I===void 0&&(m(T),I=f(T),s[T.id]=I,T.addEventListener("dispose",C));let B=E.program;i.updateUBOMapping(T,B);let v=t.render.frame;r[T.id]!==v&&(u(T),r[T.id]=v)}function f(T){let E=p();T.__bindingPointIndex=E;let I=n.createBuffer(),B=T.__size,v=T.usage;return n.bindBuffer(n.UNIFORM_BUFFER,I),n.bufferData(n.UNIFORM_BUFFER,B,v),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,E,I),I}function p(){for(let T=0;T<o;T++)if(a.indexOf(T)===-1)return a.push(T),T;return Zt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(T){let E=s[T.id],I=T.uniforms,B=T.__cache;n.bindBuffer(n.UNIFORM_BUFFER,E);for(let v=0,L=I.length;v<L;v++){let F=I[v];if(Array.isArray(F))for(let z=0,q=F.length;z<q;z++)d(F[z],v,z,B);else d(F,v,0,B)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(T,E,I,B){if(w(T,E,I,B)===!0){let v=T.__offset,L=T.value;if(Array.isArray(L)){let F=0;for(let z=0;z<L.length;z++){let q=L[z],Z=h(q);g(q,T.__data,F),typeof q!="number"&&typeof q!="boolean"&&!q.isMatrix3&&!ArrayBuffer.isView(q)&&(F+=Z.storage/Float32Array.BYTES_PER_ELEMENT)}}else g(L,T.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,v,T.__data)}}function g(T,E,I){typeof T=="number"||typeof T=="boolean"?E[0]=T:T.isMatrix3?(E[0]=T.elements[0],E[1]=T.elements[1],E[2]=T.elements[2],E[3]=0,E[4]=T.elements[3],E[5]=T.elements[4],E[6]=T.elements[5],E[7]=0,E[8]=T.elements[6],E[9]=T.elements[7],E[10]=T.elements[8],E[11]=0):ArrayBuffer.isView(T)?E.set(new T.constructor(T.buffer,T.byteOffset,E.length)):T.toArray(E,I)}function w(T,E,I,B){let v=T.value,L=E+"_"+I;if(B[L]===void 0)return typeof v=="number"||typeof v=="boolean"?B[L]=v:ArrayBuffer.isView(v)?B[L]=v.slice():B[L]=v.clone(),!0;{let F=B[L];if(typeof v=="number"||typeof v=="boolean"){if(F!==v)return B[L]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(F.equals(v)===!1)return F.copy(v),!0}}return!1}function m(T){let E=T.uniforms,I=0,B=16;for(let L=0,F=E.length;L<F;L++){let z=Array.isArray(E[L])?E[L]:[E[L]];for(let q=0,Z=z.length;q<Z;q++){let k=z[q],Y=Array.isArray(k.value)?k.value:[k.value];for(let y=0,_=Y.length;y<_;y++){let M=Y[y],b=h(M),A=I%B,R=A%b.boundary,W=A+R;I+=R,W!==0&&B-W<b.storage&&(I+=B-W),k.__data=new Float32Array(b.storage/Float32Array.BYTES_PER_ELEMENT),k.__offset=I,I+=b.storage}}}let v=I%B;return v>0&&(I+=B-v),T.__size=I,T.__cache={},this}function h(T){let E={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(E.boundary=4,E.storage=4):T.isVector2?(E.boundary=8,E.storage=8):T.isVector3||T.isColor?(E.boundary=16,E.storage=12):T.isVector4?(E.boundary=16,E.storage=16):T.isMatrix3?(E.boundary=48,E.storage=48):T.isMatrix4?(E.boundary=64,E.storage=64):T.isTexture?Yt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(T)?(E.boundary=16,E.storage=T.byteLength):Yt("WebGLRenderer: Unsupported uniform value type.",T),E}function C(T){let E=T.target;E.removeEventListener("dispose",C);let I=a.indexOf(E.__bindingPointIndex);a.splice(I,1),n.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function N(){for(let T in s)n.deleteBuffer(s[T]);a=[],s={},r={}}return{bind:l,update:c,dispose:N}}var X0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Un=null;function q0(){return Un===null&&(Un=new rs(X0,16,16,fi,fn),Un.name="DFG_LUT",Un.minFilter=Ge,Un.magFilter=Ge,Un.wrapS=Rn,Un.wrapT=Rn,Un.generateMipmaps=!1,Un.needsUpdate=!0),Un}var Mo=class{constructor(t={}){let{canvas:e=hh(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:p=!1,reversedDepthBuffer:u=!1,outputBufferType:d=sn}=t;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;let w=d,m=new Set([Fa,Ua,Da]),h=new Set([sn,An,ps,ms,La,Na]),C=new Uint32Array(4),N=new Int32Array(4),T=new j,E=null,I=null,B=[],v=[],L=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Tn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let F=this,z=!1,q=null,Z=null,k=null,Y=null;this._outputColorSpace=cn;let y=0,_=0,M=null,b=-1,A=null,R=new be,W=new be,lt=null,gt=new $t(0),ft=0,It=e.width,J=e.height,it=1,Tt=null,Bt=null,Et=new be(0,0,It,J),Jt=new be(0,0,It,J),ve=!1,qt=new as,ne=!1,ce=!1,jt=new oe,xe=new j,Ae=new be,Pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Me=!1;function me(){return M===null?it:1}let X=i;function ze(S,G){return e.getContext(S,G)}let pe,P,x,K,nt,ot,St,mt,rt,ut,yt,Ft,Rt,_t,Vt,Xt,Kt,H,Ct,ct,At,Dt,dt;try{let S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:f,failIfMajorPerformanceCaveat:p};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"186"}`),e.addEventListener("webglcontextlost",ye,!1),e.addEventListener("webglcontextrestored",ue,!1),e.addEventListener("webglcontextcreationerror",Ke,!1),X===null){let G="webgl2";if(X=ze(G,S),X===null)throw ze(G)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ht()}catch(S){throw e.removeEventListener("webglcontextlost",ye,!1),e.removeEventListener("webglcontextrestored",ue,!1),e.removeEventListener("webglcontextcreationerror",Ke,!1),Zt("WebGLRenderer: "+S.message),S}function Ht(){pe=new jp(X),pe.init(),At=new z0(X,pe),P=new Hp(X,pe,t,At),x=new O0(X,pe),P.reversedDepthBuffer&&u&&x.buffers.depth.setReversed(!0),Z=X.createFramebuffer(),k=X.createFramebuffer(),Y=X.createFramebuffer(),K=new nm(X),nt=new b0,ot=new B0(X,pe,x,nt,P,At,K),St=new Qp(F),mt=new sf(X),Dt=new Vp(X,mt),rt=new tm(X,mt,K,Dt),ut=new sm(X,rt,mt,Dt,K),H=new im(X,P,ot),Vt=new Wp(nt),yt=new S0(F,St,pe,P,Dt,Vt),Ft=new H0(F,nt),Rt=new T0,_t=new I0(pe),Kt=new kp(F,St,x,ut,g,l),Xt=new F0(F,ut,P),dt=new W0(X,K,P,x),Ct=new Gp(X,pe,K),ct=new em(X,pe,K),K.programs=yt.programs,F.capabilities=P,F.extensions=pe,F.properties=nt,F.renderLists=Rt,F.shadowMap=Xt,F.state=x,F.info=K}w!==sn&&(L=new am(w,e.width,e.height,o,s,r));let zt=new ec(F,X);this.xr=zt,this.getContext=function(){return X},this.getContextAttributes=function(){return X.getContextAttributes()},this.forceContextLoss=function(){let S=pe.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=pe.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return it},this.setPixelRatio=function(S){S!==void 0&&(it=S,this.setSize(It,J,!1))},this.getSize=function(S){return S.set(It,J)},this.setSize=function(S,G,Q=!0){if(zt.isPresenting){Yt("WebGLRenderer: Can't change size while VR device is presenting.");return}It=S,J=G,e.width=Math.floor(S*it),e.height=Math.floor(G*it),Q===!0&&(e.style.width=S+"px",e.style.height=G+"px"),L!==null&&L.setSize(e.width,e.height),this.setViewport(0,0,S,G)},this.getDrawingBufferSize=function(S){return S.set(It*it,J*it).floor()},this.setDrawingBufferSize=function(S,G,Q){It=S,J=G,it=Q,e.width=Math.floor(S*Q),e.height=Math.floor(G*Q),this.setViewport(0,0,S,G)},this.setEffects=function(S){if(w===sn){Zt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let G=0;G<S.length;G++)if(S[G].isOutputPass===!0){Yt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}L.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(R)},this.getViewport=function(S){return S.copy(Et)},this.setViewport=function(S,G,Q,tt){S.isVector4?Et.set(S.x,S.y,S.z,S.w):Et.set(S,G,Q,tt),x.viewport(R.copy(Et).multiplyScalar(it).round())},this.getScissor=function(S){return S.copy(Jt)},this.setScissor=function(S,G,Q,tt){S.isVector4?Jt.set(S.x,S.y,S.z,S.w):Jt.set(S,G,Q,tt),x.scissor(W.copy(Jt).multiplyScalar(it).round())},this.getScissorTest=function(){return ve},this.setScissorTest=function(S){x.setScissorTest(ve=S)},this.setOpaqueSort=function(S){Tt=S},this.setTransparentSort=function(S){Bt=S},this.getClearColor=function(S){return S.copy(Kt.getClearColor())},this.setClearColor=function(){Kt.setClearColor(...arguments)},this.getClearAlpha=function(){return Kt.getClearAlpha()},this.setClearAlpha=function(){Kt.setClearAlpha(...arguments)},this.clear=function(S=!0,G=!0,Q=!0){let tt=0;if(S){let et=!1;if(M!==null){let Pt=M.texture.format;et=m.has(Pt)}if(et){let Pt=M.texture.type,Ut=h.has(Pt),Lt=Kt.getClearColor(),U=Kt.getClearAlpha(),O=Lt.r,$=Lt.g,at=Lt.b;Ut?(C[0]=O,C[1]=$,C[2]=at,C[3]=U,X.clearBufferuiv(X.COLOR,0,C)):(N[0]=O,N[1]=$,N[2]=at,N[3]=U,X.clearBufferiv(X.COLOR,0,N))}else tt|=X.COLOR_BUFFER_BIT}G&&(tt|=X.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Q&&(tt|=X.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),tt!==0&&X.clear(tt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),q=S},this.dispose=function(){e.removeEventListener("webglcontextlost",ye,!1),e.removeEventListener("webglcontextrestored",ue,!1),e.removeEventListener("webglcontextcreationerror",Ke,!1),Kt.dispose(),Rt.dispose(),_t.dispose(),nt.dispose(),St.dispose(),ut.dispose(),Dt.dispose(),dt.dispose(),yt.dispose(),zt.dispose(),zt.removeEventListener("sessionstart",ke),zt.removeEventListener("sessionend",Bi),Jn.stop()};function ye(S){S.preventDefault(),Il("WebGLRenderer: Context Lost."),z=!0}function ue(){Il("WebGLRenderer: Context Restored."),z=!1;let S=K.autoReset,G=Xt.enabled,Q=Xt.autoUpdate,tt=Xt.needsUpdate,et=Xt.type;Ht(),K.autoReset=S,Xt.enabled=G,Xt.autoUpdate=Q,Xt.needsUpdate=tt,Xt.type=et}function Ke(S){Zt("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function an(S){let G=S.target;G.removeEventListener("dispose",an),Eo(G)}function Eo(S){Co(S),nt.remove(S)}function Co(S){let G=nt.get(S).programs;G!==void 0&&(G.forEach(function(Q){yt.releaseProgram(Q)}),S.isShaderMaterial&&yt.releaseShaderCache(S))}this.renderBufferDirect=function(S,G,Q,tt,et,Pt){G===null&&(G=Pe);let Ut=et.isMesh&&et.matrixWorld.determinantAffine()<0,Lt=Qe(S,G,Q,tt,et);x.setMaterial(tt,Ut);let U=Q.index,O=1;if(tt.wireframe===!0){if(U=rt.getWireframeAttribute(Q),U===void 0)return;O=2}let $=Q.drawRange,at=Q.attributes.position,st=$.start*O,V=($.start+$.count)*O;Pt!==null&&(st=Math.max(st,Pt.start*O),V=Math.min(V,(Pt.start+Pt.count)*O)),U!==null?(st=Math.max(st,0),V=Math.min(V,U.count)):at!=null&&(st=Math.max(st,0),V=Math.min(V,at.count));let pt=V-st;if(pt<0||pt===1/0)return;Dt.setup(et,tt,Lt,Q,U);let Mt,vt=Ct;if(U!==null&&(Mt=mt.get(U),vt=ct,vt.setIndex(Mt)),et.isMesh)tt.wireframe===!0?(x.setLineWidth(tt.wireframeLinewidth*me()),vt.setMode(X.LINES)):vt.setMode(X.TRIANGLES);else if(et.isLine){let bt=tt.linewidth;bt===void 0&&(bt=1),x.setLineWidth(bt*me()),et.isLineSegments?vt.setMode(X.LINES):et.isLineLoop?vt.setMode(X.LINE_LOOP):vt.setMode(X.LINE_STRIP)}else et.isPoints?vt.setMode(X.POINTS):et.isSprite&&vt.setMode(X.TRIANGLES);if(et.isBatchedMesh)if(pe.get("WEBGL_multi_draw"))vt.renderMultiDraw(et._multiDrawStarts,et._multiDrawCounts,et._multiDrawCount);else{let bt=et._multiDrawStarts,ht=et._multiDrawCounts,Gt=et._multiDrawCount,wt=U?mt.get(U).bytesPerElement:1,Ot=nt.get(tt).currentProgram.getUniforms();for(let kt=0;kt<Gt;kt++)Ot.setValue(X,"_gl_DrawID",kt),vt.render(bt[kt]/wt,ht[kt])}else if(et.isInstancedMesh)vt.renderInstances(st,pt,et.count);else if(Q.isInstancedBufferGeometry){let bt=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,ht=Math.min(Q.instanceCount,bt);vt.renderInstances(st,pt,ht)}else vt.render(st,pt)};function Oi(S,G,Q,tt){q!==null&&S.isNodeMaterial&&q.setObject(tt,S),ne===!0&&Vt.setState(S,Q,!1),S.transparent===!0&&S.side===nn&&S.forceSinglePass===!1?(S.side=$e,S.needsUpdate=!0,_i(S,G,tt),S.side=li,S.needsUpdate=!0,_i(S,G,tt),S.side=nn):_i(S,G,tt)}this.compile=function(S,G,Q=null){Q===null&&(Q=S),q!==null&&q.renderStart(S,G,Q),I=_t.get(Q),I.init(G),v.push(I),Q.traverseVisible(function(et){et.isLight&&et.layers.test(G.layers)&&(I.pushLight(et),et.castShadow&&I.pushShadow(et))}),S!==Q&&S.traverseVisible(function(et){et.isLight&&et.layers.test(G.layers)&&(I.pushLight(et),et.castShadow&&I.pushShadow(et))}),I.setupLights(),q!==null&&q.updateLights(I.state.lightsArray),ce=this.localClippingEnabled,ne=Vt.init(this.clippingPlanes,ce),ne===!0&&Vt.setGlobalState(this.clippingPlanes,G),q!==null&&Xt.render(I.state.shadowsArray,Q,G);let tt=new Set;return S.traverse(function(et){if(!(et.isMesh||et.isPoints||et.isLine||et.isSprite))return;let Pt=et.material;if(Pt)if(Array.isArray(Pt))for(let Ut=0;Ut<Pt.length;Ut++){let Lt=Pt[Ut];Oi(Lt,Q,G,et),tt.add(Lt)}else Oi(Pt,Q,G,et),tt.add(Pt)}),I=v.pop(),q!==null&&q.renderEnd(),tt},this.compileAsync=function(S,G,Q=null){let tt=this.compile(S,G,Q);return new Promise(et=>{function Pt(){if(tt.forEach(function(Ut){let U=nt.get(Ut).currentProgram;(U===void 0||U.isReady())&&tt.delete(Ut)}),tt.size===0){et(S);return}setTimeout(Pt,10)}pe.get("KHR_parallel_shader_compile")!==null?Pt():setTimeout(Pt,10)})};let Ie=null;function Ro(S){Ie&&Ie(S)}function ke(){Jn.stop()}function Bi(){Jn.start()}let Jn=new Hh;Jn.setAnimationLoop(Ro),typeof self<"u"&&Jn.setContext(self),this.setAnimationLoop=function(S){Ie=S,zt.setAnimationLoop(S),S===null?Jn.stop():Jn.start()},zt.addEventListener("sessionstart",ke),zt.addEventListener("sessionend",Bi),this.render=function(S,G){if(G!==void 0&&G.isCamera!==!0){Zt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(z===!0)return;q!==null&&q.renderStart(S,G);let Q=zt.enabled===!0&&zt.isPresenting===!0,tt=L!==null&&(M===null||Q)&&L.begin(F,M);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),zt.enabled===!0&&zt.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(zt.cameraAutoUpdate===!0&&zt.updateCamera(G),G=zt.getCamera()),S.isScene===!0&&S.onBeforeRender(F,S,G,M),I=_t.get(S,v.length),I.init(G),I.state.textureUnits=ot.getTextureUnits(),v.push(I),jt.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),qt.setFromProjectionMatrix(jt,bn,G.reversedDepth),ce=this.localClippingEnabled,ne=Vt.init(this.clippingPlanes,ce),E=Rt.get(S,B.length),E.init(),B.push(E),zt.enabled===!0&&zt.isPresenting===!0){let Ut=F.xr.getDepthSensingMesh();Ut!==null&&Le(Ut,G,-1/0,F.sortObjects)}Le(S,G,0,F.sortObjects),E.finish(),q!==null&&q.updateLights(I.state.lightsArray),F.sortObjects===!0&&E.sort(Tt,Bt),Me=zt.enabled===!1||zt.isPresenting===!1||zt.hasDepthSensing()===!1,Me&&Kt.addToRenderList(E,S),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),ne===!0&&Vt.beginShadows();let et=I.state.shadowsArray;if(Xt.render(et,S,G),ne===!0&&Vt.endShadows(),(tt&&L.hasRenderPass())===!1){let Ut=E.opaque,Lt=E.transmissive;if(I.setupLights(),G.isArrayCamera){let U=G.cameras;if(Lt.length>0)for(let O=0,$=U.length;O<$;O++){let at=U[O];Mr(Ut,Lt,S,at)}Me&&Kt.render(S);for(let O=0,$=U.length;O<$;O++){let at=U[O];yr(E,S,at,at.viewport)}}else Lt.length>0&&Mr(Ut,Lt,S,G),Me&&Kt.render(S),yr(E,S,G)}M!==null&&_===0&&(ot.updateMultisampleRenderTarget(M),ot.updateRenderTargetMipmap(M)),tt&&L.end(F),S.isScene===!0&&S.onAfterRender(F,S,G),Dt.resetDefaultState(),b=-1,A=null,v.pop(),v.length>0?(I=v[v.length-1],ot.setTextureUnits(I.state.textureUnits),ne===!0&&Vt.setGlobalState(F.clippingPlanes,I.state.camera)):I=null,B.pop(),B.length>0?E=B[B.length-1]:E=null,q!==null&&q.renderEnd()};function Le(S,G,Q,tt){if(S.visible===!1)return;if(S.layers.test(G.layers)){if(S.isGroup)Q=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(G);else if(S.isLightProbeGrid)I.pushLightProbeGrid(S);else if(S.isLight)I.pushLight(S),S.castShadow&&I.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||S.intersectsFrustum(qt)){tt&&Ae.setFromMatrixPosition(S.matrixWorld).applyMatrix4(jt);let Ut=ut.update(S),Lt=S.material;Lt.visible&&E.push(S,Ut,Lt,Q,Ae.z,null,G)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||S.intersectsFrustum(qt))){let Ut=ut.update(S),Lt=S.material;if(tt&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Ae.copy(S.boundingSphere.center)):(Ut.boundingSphere===null&&Ut.computeBoundingSphere(),Ae.copy(Ut.boundingSphere.center)),Ae.applyMatrix4(S.matrixWorld).applyMatrix4(jt)),Array.isArray(Lt)){let U=Ut.groups;for(let O=0,$=U.length;O<$;O++){let at=U[O],st=Lt[at.materialIndex];st&&st.visible&&E.push(S,Ut,st,Q,Ae.z,at,G)}}else Lt.visible&&E.push(S,Ut,Lt,Q,Ae.z,null,G)}}let Pt=S.children;for(let Ut=0,Lt=Pt.length;Ut<Lt;Ut++)Le(Pt[Ut],G,Q,tt)}function yr(S,G,Q,tt){let{opaque:et,transmissive:Pt,transparent:Ut}=S;I.setupLightsView(Q),ne===!0&&Vt.setGlobalState(F.clippingPlanes,Q),tt&&x.viewport(R.copy(tt)),et.length>0&&gi(et,G,Q),Pt.length>0&&gi(Pt,G,Q),Ut.length>0&&gi(Ut,G,Q),x.buffers.depth.setTest(!0),x.buffers.depth.setMask(!0),x.buffers.color.setMask(!0),x.setPolygonOffset(!1)}function Mr(S,G,Q,tt){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;if(I.state.transmissionRenderTarget[tt.id]===void 0){let st=pe.has("EXT_color_buffer_half_float")||pe.has("EXT_color_buffer_float");I.state.transmissionRenderTarget[tt.id]=new He(1,1,{generateMipmaps:!0,type:st?fn:sn,minFilter:hi,samples:Math.max(4,P.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ae.workingColorSpace})}let Pt=I.state.transmissionRenderTarget[tt.id],Ut=tt.viewport||R;Pt.setSize(Ut.z*F.transmissionResolutionScale,Ut.w*F.transmissionResolutionScale);let Lt=F.getRenderTarget(),U=F.getActiveCubeFace(),O=F.getActiveMipmapLevel();F.setRenderTarget(Pt),F.getClearColor(gt),ft=F.getClearAlpha(),ft<1&&F.setClearColor(16777215,.5),F.clear(),Me&&Kt.render(Q);let $=F.toneMapping;F.toneMapping=Tn;let at=tt.viewport;if(tt.viewport!==void 0&&(tt.viewport=void 0),I.setupLightsView(tt),ne===!0&&Vt.setGlobalState(F.clippingPlanes,tt),gi(S,Q,tt),ot.updateMultisampleRenderTarget(Pt),ot.updateRenderTargetMipmap(Pt),pe.has("WEBGL_multisampled_render_to_texture")===!1){let st=!1;for(let V=0,pt=G.length;V<pt;V++){let Mt=G[V],{object:vt,geometry:bt,material:ht,group:Gt}=Mt;if(ht.side===nn&&vt.layers.test(tt.layers)){let wt=ht.side;ht.side=$e,ht.needsUpdate=!0,bs(vt,Q,tt,bt,ht,Gt),ht.side=wt,ht.needsUpdate=!0,st=!0}}st===!0&&(ot.updateMultisampleRenderTarget(Pt),ot.updateRenderTargetMipmap(Pt))}F.setRenderTarget(Lt,U,O),F.setClearColor(gt,ft),at!==void 0&&(tt.viewport=at),F.toneMapping=$}function gi(S,G,Q){let tt=G.isScene===!0?G.overrideMaterial:null;for(let et=0,Pt=S.length;et<Pt;et++){let Ut=S[et],{object:Lt,geometry:U,group:O}=Ut,$=Ut.material;$.allowOverride===!0&&tt!==null&&($=tt),Lt.layers.test(Q.layers)&&bs(Lt,G,Q,U,$,O)}}function bs(S,G,Q,tt,et,Pt){q!==null&&et.isNodeMaterial&&q.setObject(S,et),S.onBeforeRender(F,G,Q,tt,et,Pt),S.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),et.onBeforeRender(F,G,Q,tt,S,Pt),et.transparent===!0&&et.side===nn&&et.forceSinglePass===!1?(et.side=$e,et.needsUpdate=!0,F.renderBufferDirect(Q,G,tt,et,S,Pt),et.side=li,et.needsUpdate=!0,F.renderBufferDirect(Q,G,tt,et,S,Pt),et.side=nn):F.renderBufferDirect(Q,G,tt,et,S,Pt),S.onAfterRender(F,G,Q,tt,et,Pt)}function _i(S,G,Q){G.isScene!==!0&&(G=Pe);let tt=nt.get(S),et=I.state.lights,Pt=I.state.shadowsArray,Ut=et.state.version,Lt=yt.getParameters(S,et.state,Pt,G,Q,I.state.lightProbeGridArray),U=yt.getProgramCacheKey(Lt),O=tt.programs;tt.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?G.environment:null,tt.fog=G.fog;let $=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;tt.envMap=St.get(S.envMap||tt.environment,$),tt.envMapRotation=tt.environment!==null&&S.envMap===null?G.environmentRotation:S.envMapRotation,O===void 0&&(S.addEventListener("dispose",an),O=new Map,tt.programs=O);let at=O.get(U);if(at!==void 0){if(tt.currentProgram===at&&tt.lightsStateVersion===Ut)return Sr(S,Lt),at}else Lt.uniforms=yt.getUniforms(S),q!==null&&S.isNodeMaterial&&q.build(S,Q,Lt),S.onBeforeCompile(Lt,F),at=yt.acquireProgram(Lt,U),O.set(U,at),tt.uniforms=Lt.uniforms;let st=tt.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(st.clippingPlanes=Vt.uniform),Sr(S,Lt),tt.needsLights=As(S),tt.lightsStateVersion=Ut,tt.needsLights&&(st.ambientLightColor.value=et.state.ambient,st.lightProbe.value=et.state.probe,st.sunLights.value=et.state.sun,st.sunLightShadows.value=et.state.sunShadow,st.directionalLights.value=et.state.directional,st.directionalLightShadows.value=et.state.directionalShadow,st.spotLights.value=et.state.spot,st.spotLightShadows.value=et.state.spotShadow,st.rectAreaLights.value=et.state.rectArea,st.ltc_1.value=et.state.rectAreaLTC1,st.ltc_2.value=et.state.rectAreaLTC2,st.pointLights.value=et.state.point,st.pointLightShadows.value=et.state.pointShadow,st.hemisphereLights.value=et.state.hemi,st.sunShadowMatrix.value=et.state.sunShadowMatrix,st.sunShadowCascade.value=et.state.sunShadowCascade,st.directionalShadowMatrix.value=et.state.directionalShadowMatrix,st.spotLightMatrix.value=et.state.spotLightMatrix,st.spotLightMap.value=et.state.spotLightMap,st.pointShadowMatrix.value=et.state.pointShadowMatrix),tt.lightProbeGrid=I.state.lightProbeGridArray.length>0,tt.currentProgram=at,tt.uniformsList=null,at}function ws(S){if(S.uniformsList===null){let G=S.currentProgram.getUniforms();S.uniformsList=xs.seqWithValue(G.seq,S.uniforms)}return S.uniformsList}function Sr(S,G){let Q=nt.get(S);Q.outputColorSpace=G.outputColorSpace,Q.batching=G.batching,Q.batchingColor=G.batchingColor,Q.instancing=G.instancing,Q.instancingColor=G.instancingColor,Q.instancingMorph=G.instancingMorph,Q.skinning=G.skinning,Q.morphTargets=G.morphTargets,Q.morphNormals=G.morphNormals,Q.morphColors=G.morphColors,Q.morphTargetsCount=G.morphTargetsCount,Q.numClippingPlanes=G.numClippingPlanes,Q.numIntersection=G.numClipIntersection,Q.vertexAlphas=G.vertexAlphas,Q.vertexTangents=G.vertexTangents,Q.toneMapping=G.toneMapping}function Ts(S,G){if(S.length===0)return null;if(S.length===1)return S[0].texture!==null?S[0]:null;T.setFromMatrixPosition(G.matrixWorld);for(let Q=0,tt=S.length;Q<tt;Q++){let et=S[Q];if(et.texture!==null&&et.boundingBox.containsPoint(T))return et}return null}function Qe(S,G,Q,tt,et){G.isScene!==!0&&(G=Pe),ot.resetTextureUnits();let Pt=G.fog,Ut=tt.isMeshStandardMaterial||tt.isMeshLambertMaterial||tt.isMeshPhongMaterial?G.environment:null,Lt=M===null?F.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:ae.workingColorSpace,U=tt.isMeshStandardMaterial||tt.isMeshLambertMaterial&&!tt.envMap||tt.isMeshPhongMaterial&&!tt.envMap,O=St.get(tt.envMap||Ut,U),$=tt.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,at=!!Q.attributes.tangent&&(!!tt.normalMap||tt.anisotropy>0),st=!!Q.morphAttributes.position,V=!!Q.morphAttributes.normal,pt=!!Q.morphAttributes.color,Mt=Tn;tt.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(Mt=F.toneMapping);let vt=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,bt=vt!==void 0?vt.length:0,ht=nt.get(tt),Gt=I.state.lights;if(ne===!0&&(ce===!0||S!==A)){let fe=S===A&&tt.id===b;Vt.setState(tt,S,fe)}let wt=!1;tt.version===ht.__version?(ht.needsLights&&ht.lightsStateVersion!==Gt.state.version||ht.outputColorSpace!==Lt||et.isBatchedMesh&&ht.batching===!1||!et.isBatchedMesh&&ht.batching===!0||et.isBatchedMesh&&ht.batchingColor===!0&&et._colorsTexture===null||et.isBatchedMesh&&ht.batchingColor===!1&&et._colorsTexture!==null||et.isInstancedMesh&&ht.instancing===!1||!et.isInstancedMesh&&ht.instancing===!0||et.isSkinnedMesh&&ht.skinning===!1||!et.isSkinnedMesh&&ht.skinning===!0||et.isInstancedMesh&&ht.instancingColor===!0&&et.instanceColor===null||et.isInstancedMesh&&ht.instancingColor===!1&&et.instanceColor!==null||et.isInstancedMesh&&ht.instancingMorph===!0&&et.morphTexture===null||et.isInstancedMesh&&ht.instancingMorph===!1&&et.morphTexture!==null||ht.envMap!==O||tt.fog===!0&&ht.fog!==Pt||ht.numClippingPlanes!==void 0&&(ht.numClippingPlanes!==Vt.numPlanes||ht.numIntersection!==Vt.numIntersection)||ht.vertexAlphas!==$||ht.vertexTangents!==at||ht.morphTargets!==st||ht.morphNormals!==V||ht.morphColors!==pt||ht.toneMapping!==Mt||ht.morphTargetsCount!==bt||!!ht.lightProbeGrid!=I.state.lightProbeGridArray.length>0)&&(wt=!0):(wt=!0,ht.__version=tt.version);let Ot=ht.currentProgram;wt===!0&&(Ot=_i(tt,G,et),q&&tt.isNodeMaterial&&q.onUpdateProgram(tt,Ot,ht));let kt=!1,re=!1,Re=!1,te=Ot.getUniforms(),he=ht.uniforms;if(x.useProgram(Ot.program)&&(kt=!0,re=!0,Re=!0),tt.id!==b&&(b=tt.id,re=!0),ht.needsLights){let fe=Ts(I.state.lightProbeGridArray,et);ht.lightProbeGrid!==fe&&(ht.lightProbeGrid=fe,re=!0)}if(kt||A!==S){x.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),te.setValue(X,"projectionMatrix",S.projectionMatrix),te.setValue(X,"viewMatrix",S.matrixWorldInverse);let xn=te.map.cameraPosition;xn!==void 0&&xn.setValue(X,xe.setFromMatrixPosition(S.matrixWorld)),P.logarithmicDepthBuffer&&te.setValue(X,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(tt.isMeshPhongMaterial||tt.isMeshToonMaterial||tt.isMeshLambertMaterial||tt.isMeshBasicMaterial||tt.isMeshStandardMaterial||tt.isShaderMaterial)&&te.setValue(X,"isOrthographic",S.isOrthographicCamera===!0),A!==S&&(A=S,re=!0,Re=!0)}if(ht.needsLights&&(Gt.state.sunShadowMap.length>0&&te.setValue(X,"sunShadowMap",Gt.state.sunShadowMap,ot),Gt.state.directionalShadowMap.length>0&&te.setValue(X,"directionalShadowMap",Gt.state.directionalShadowMap,ot),Gt.state.spotShadowMap.length>0&&te.setValue(X,"spotShadowMap",Gt.state.spotShadowMap,ot),Gt.state.pointShadowMap.length>0&&te.setValue(X,"pointShadowMap",Gt.state.pointShadowMap,ot)),et.isSkinnedMesh){te.setOptional(X,et,"bindMatrix"),te.setOptional(X,et,"bindMatrixInverse");let fe=et.skeleton;fe&&(fe.boneTexture===null&&fe.computeBoneTexture(),te.setValue(X,"boneTexture",fe.boneTexture,ot))}et.isBatchedMesh&&(te.setOptional(X,et,"batchingTexture"),te.setValue(X,"batchingTexture",et._matricesTexture,ot),te.setOptional(X,et,"batchingIdTexture"),te.setValue(X,"batchingIdTexture",et._indirectTexture,ot),te.setOptional(X,et,"batchingColorTexture"),et._colorsTexture!==null&&te.setValue(X,"batchingColorTexture",et._colorsTexture,ot));let En=Q.morphAttributes;if((En.position!==void 0||En.normal!==void 0||En.color!==void 0)&&H.update(et,Q,Ot),(re||ht.receiveShadow!==et.receiveShadow)&&(ht.receiveShadow=et.receiveShadow,te.setValue(X,"receiveShadow",et.receiveShadow)),(tt.isMeshStandardMaterial||tt.isMeshLambertMaterial||tt.isMeshPhongMaterial)&&tt.envMap===null&&G.environment!==null&&(he.envMapIntensity.value=G.environmentIntensity),he.dfgLUT!==void 0&&(he.dfgLUT.value=q0()),re){if(te.setValue(X,"toneMappingExposure",F.toneMappingExposure),ht.needsLights&&zi(he,Re),Pt&&tt.fog===!0&&Ft.refreshFogUniforms(he,Pt),Ft.refreshMaterialUniforms(he,tt,it,J,I.state.transmissionRenderTarget[S.id]),ht.needsLights&&ht.lightProbeGrid){let fe=ht.lightProbeGrid;he.probesSH.value=fe.texture,he.probesMin.value.copy(fe.boundingBox.min),he.probesMax.value.copy(fe.boundingBox.max),he.probesResolution.value.copy(fe.resolution)}xs.upload(X,ws(ht),he,ot)}if(tt.isShaderMaterial&&tt.uniformsNeedUpdate===!0&&(xs.upload(X,ws(ht),he,ot),tt.uniformsNeedUpdate=!1),tt.isSpriteMaterial&&te.setValue(X,"center",et.center),te.setValue(X,"modelViewMatrix",et.modelViewMatrix),te.setValue(X,"normalMatrix",et.normalMatrix),te.setValue(X,"modelMatrix",et.matrixWorld),tt.uniformsGroups!==void 0){let fe=tt.uniformsGroups;for(let xn=0,zn=fe.length;xn<zn;xn++){let Es=fe[xn];dt.update(Es,Ot),dt.bind(Es,Ot)}}return Ot}function zi(S,G){S.ambientLightColor.needsUpdate=G,S.lightProbe.needsUpdate=G,S.sunLights.needsUpdate=G,S.sunLightShadows.needsUpdate=G,S.directionalLights.needsUpdate=G,S.directionalLightShadows.needsUpdate=G,S.pointLights.needsUpdate=G,S.pointLightShadows.needsUpdate=G,S.spotLights.needsUpdate=G,S.spotLightShadows.needsUpdate=G,S.rectAreaLights.needsUpdate=G,S.hemisphereLights.needsUpdate=G}function As(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return y},this.getActiveMipmapLevel=function(){return _},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(S,G,Q){let tt=nt.get(S);tt.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,tt.__autoAllocateDepthBuffer===!1&&(tt.__useRenderToTexture=!1),nt.get(S.texture).__webglTexture=G,nt.get(S.depthTexture).__webglTexture=tt.__autoAllocateDepthBuffer?void 0:Q,tt.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,G){let Q=nt.get(S);Q.__webglFramebuffer=G,Q.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(S,G=0,Q=0){M=S,y=G,_=Q;let tt=null,et=!1,Pt=!1;if(S){let Lt=nt.get(S);if(Lt.__useDefaultFramebuffer!==void 0){x.bindFramebuffer(X.FRAMEBUFFER,Lt.__webglFramebuffer),R.copy(S.viewport),W.copy(S.scissor),lt=S.scissorTest,x.viewport(R),x.scissor(W),x.setScissorTest(lt),b=-1;return}else if(Lt.__webglFramebuffer===void 0)ot.setupRenderTarget(S);else if(Lt.__hasExternalTextures)ot.rebindTextures(S,nt.get(S.texture).__webglTexture,nt.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let $=S.depthTexture;if(Lt.__boundDepthTexture!==$){if($!==null&&nt.has($)&&(S.width!==$.image.width||S.height!==$.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ot.setupDepthRenderbuffer(S)}}let U=S.texture;(U.isData3DTexture||U.isDataArrayTexture||U.isCompressedArrayTexture)&&(Pt=!0);let O=nt.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(O[G])?tt=O[G][Q]:tt=O[G],et=!0):S.samples>0&&ot.useMultisampledRTT(S)===!1?tt=nt.get(S).__webglMultisampledFramebuffer:Array.isArray(O)?tt=O[Q]:tt=O,R.copy(S.viewport),W.copy(S.scissor),lt=S.scissorTest}else R.copy(Et).multiplyScalar(it).floor(),W.copy(Jt).multiplyScalar(it).floor(),lt=ve;if(Q!==0&&(tt=Z),x.bindFramebuffer(X.FRAMEBUFFER,tt)&&x.drawBuffers(S,tt),x.viewport(R),x.scissor(W),x.setScissorTest(lt),et){let Lt=nt.get(S.texture);X.framebufferTexture2D(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_CUBE_MAP_POSITIVE_X+G,Lt.__webglTexture,Q)}else if(Pt){let Lt=G;for(let U=0;U<S.textures.length;U++){let O=nt.get(S.textures[U]);X.framebufferTextureLayer(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0+U,O.__webglTexture,Q,Lt)}}else if(S!==null&&Q!==0){let Lt=nt.get(S.texture);X.framebufferTexture2D(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_2D,Lt.__webglTexture,Q)}b=-1};function br(S){let G=nt.get(S);return(G.__readFormat!==S.format||G.__readType!==S.type)&&(G.__readFormat=S.format,G.__readType=S.type,G.__formatReadable=P.textureFormatReadable(S.format),G.__typeReadable=P.textureTypeReadable(S.type)),G}this.readRenderTargetPixels=function(S,G,Q,tt,et,Pt,Ut,Lt=0){if(!(S&&S.isWebGLRenderTarget)){Zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let U=nt.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Ut!==void 0&&(U=U[Ut]),U){x.bindFramebuffer(X.FRAMEBUFFER,U);try{let O=S.textures[Lt],$=O.format,at=O.type;S.textures.length>1&&X.readBuffer(X.COLOR_ATTACHMENT0+Lt);let st=br(O);if(st.__formatReadable===!1){Zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(st.__typeReadable===!1){Zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=S.width-tt&&Q>=0&&Q<=S.height-et&&X.readPixels(G,Q,tt,et,At.convert($),At.convert(at),Pt)}finally{let O=M!==null?nt.get(M).__webglFramebuffer:null;x.bindFramebuffer(X.FRAMEBUFFER,O)}}},this.readRenderTargetPixelsAsync=async function(S,G,Q,tt,et,Pt,Ut,Lt=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let U=nt.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Ut!==void 0&&(U=U[Ut]),U)if(G>=0&&G<=S.width-tt&&Q>=0&&Q<=S.height-et){x.bindFramebuffer(X.FRAMEBUFFER,U);let O=S.textures[Lt],$=O.format,at=O.type;S.textures.length>1&&X.readBuffer(X.COLOR_ATTACHMENT0+Lt);let st=br(O);if(st.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(st.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let V=X.createBuffer();X.bindBuffer(X.PIXEL_PACK_BUFFER,V),X.bufferData(X.PIXEL_PACK_BUFFER,Pt.byteLength,X.STREAM_READ),X.readPixels(G,Q,tt,et,At.convert($),At.convert(at),0),X.bindBuffer(X.PIXEL_PACK_BUFFER,null);let pt=M!==null?nt.get(M).__webglFramebuffer:null;x.bindFramebuffer(X.FRAMEBUFFER,pt);let Mt=X.fenceSync(X.SYNC_GPU_COMMANDS_COMPLETE,0);return X.flush(),await fh(X,Mt,4),X.bindBuffer(X.PIXEL_PACK_BUFFER,V),X.getBufferSubData(X.PIXEL_PACK_BUFFER,0,Pt),X.bindBuffer(X.PIXEL_PACK_BUFFER,null),X.deleteBuffer(V),X.deleteSync(Mt),Pt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,G=null,Q=0){let tt=Math.pow(2,-Q),et=Math.floor(S.image.width*tt),Pt=Math.floor(S.image.height*tt),Ut=G!==null?G.x:0,Lt=G!==null?G.y:0;ot.setTexture2D(S,0),X.copyTexSubImage2D(X.TEXTURE_2D,Q,0,0,Ut,Lt,et,Pt),x.unbindTexture()},this.copyTextureToTexture=function(S,G,Q=null,tt=null,et=0,Pt=0){let Ut,Lt,U,O,$,at,st,V,pt,Mt=S.isCompressedTexture?S.mipmaps[Pt]:S.image;if(Q!==null)Ut=Q.max.x-Q.min.x,Lt=Q.max.y-Q.min.y,U=Q.isBox3?Q.max.z-Q.min.z:1,O=Q.min.x,$=Q.min.y,at=Q.isBox3?Q.min.z:0;else{let he=Math.pow(2,-et);Ut=Math.floor(Mt.width*he),Lt=Math.floor(Mt.height*he),S.isDataArrayTexture?U=Mt.depth:S.isData3DTexture?U=Math.floor(Mt.depth*he):U=1,O=0,$=0,at=0}tt!==null?(st=tt.x,V=tt.y,pt=tt.z):(st=0,V=0,pt=0);let vt=At.convert(G.format),bt=At.convert(G.type),ht;G.isData3DTexture?(ot.setTexture3D(G,0),ht=X.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(ot.setTexture2DArray(G,0),ht=X.TEXTURE_2D_ARRAY):(ot.setTexture2D(G,0),ht=X.TEXTURE_2D),x.activeTexture(X.TEXTURE0),x.pixelStorei(X.UNPACK_FLIP_Y_WEBGL,G.flipY),x.pixelStorei(X.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),x.pixelStorei(X.UNPACK_ALIGNMENT,G.unpackAlignment);let Gt=x.getParameter(X.UNPACK_ROW_LENGTH),wt=x.getParameter(X.UNPACK_IMAGE_HEIGHT),Ot=x.getParameter(X.UNPACK_SKIP_PIXELS),kt=x.getParameter(X.UNPACK_SKIP_ROWS),re=x.getParameter(X.UNPACK_SKIP_IMAGES);x.pixelStorei(X.UNPACK_ROW_LENGTH,Mt.width),x.pixelStorei(X.UNPACK_IMAGE_HEIGHT,Mt.height),x.pixelStorei(X.UNPACK_SKIP_PIXELS,O),x.pixelStorei(X.UNPACK_SKIP_ROWS,$),x.pixelStorei(X.UNPACK_SKIP_IMAGES,at);let Re=S.isDataArrayTexture||S.isData3DTexture,te=G.isDataArrayTexture||G.isData3DTexture;if(S.isDepthTexture){let he=nt.get(S),En=nt.get(G),fe=nt.get(he.__renderTarget),xn=nt.get(En.__renderTarget);x.bindFramebuffer(X.READ_FRAMEBUFFER,fe.__webglFramebuffer),x.bindFramebuffer(X.DRAW_FRAMEBUFFER,xn.__webglFramebuffer);for(let zn=0;zn<U;zn++)Re&&(X.framebufferTextureLayer(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,nt.get(S).__webglTexture,et,at+zn),X.framebufferTextureLayer(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,nt.get(G).__webglTexture,Pt,pt+zn)),X.blitFramebuffer(O,$,Ut,Lt,st,V,Ut,Lt,X.DEPTH_BUFFER_BIT,X.NEAREST);x.bindFramebuffer(X.READ_FRAMEBUFFER,null),x.bindFramebuffer(X.DRAW_FRAMEBUFFER,null)}else if(et!==0||S.isRenderTargetTexture||nt.has(S)){let he=nt.get(S),En=nt.get(G);x.bindFramebuffer(X.READ_FRAMEBUFFER,k),x.bindFramebuffer(X.DRAW_FRAMEBUFFER,Y);for(let fe=0;fe<U;fe++)Re?X.framebufferTextureLayer(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,he.__webglTexture,et,at+fe):X.framebufferTexture2D(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_2D,he.__webglTexture,et),te?X.framebufferTextureLayer(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,En.__webglTexture,Pt,pt+fe):X.framebufferTexture2D(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_2D,En.__webglTexture,Pt),et!==0?X.blitFramebuffer(O,$,Ut,Lt,st,V,Ut,Lt,X.COLOR_BUFFER_BIT,X.NEAREST):te?X.copyTexSubImage3D(ht,Pt,st,V,pt+fe,O,$,Ut,Lt):X.copyTexSubImage2D(ht,Pt,st,V,O,$,Ut,Lt);x.bindFramebuffer(X.READ_FRAMEBUFFER,null),x.bindFramebuffer(X.DRAW_FRAMEBUFFER,null)}else te?S.isDataTexture||S.isData3DTexture?X.texSubImage3D(ht,Pt,st,V,pt,Ut,Lt,U,vt,bt,Mt.data):G.isCompressedArrayTexture?X.compressedTexSubImage3D(ht,Pt,st,V,pt,Ut,Lt,U,vt,Mt.data):X.texSubImage3D(ht,Pt,st,V,pt,Ut,Lt,U,vt,bt,Mt):S.isDataTexture?X.texSubImage2D(X.TEXTURE_2D,Pt,st,V,Ut,Lt,vt,bt,Mt.data):S.isCompressedTexture?X.compressedTexSubImage2D(X.TEXTURE_2D,Pt,st,V,Mt.width,Mt.height,vt,Mt.data):X.texSubImage2D(X.TEXTURE_2D,Pt,st,V,Ut,Lt,vt,bt,Mt);x.pixelStorei(X.UNPACK_ROW_LENGTH,Gt),x.pixelStorei(X.UNPACK_IMAGE_HEIGHT,wt),x.pixelStorei(X.UNPACK_SKIP_PIXELS,Ot),x.pixelStorei(X.UNPACK_SKIP_ROWS,kt),x.pixelStorei(X.UNPACK_SKIP_IMAGES,re),Pt===0&&G.generateMipmaps&&X.generateMipmap(ht),x.unbindTexture()},this.initRenderTarget=function(S){nt.get(S).__webglFramebuffer===void 0&&ot.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?ot.setTextureCube(S,0):S.isData3DTexture?ot.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?ot.setTexture2DArray(S,0):ot.setTexture2D(S,0),x.unbindTexture()},this.resetState=function(){y=0,_=0,M=null,x.reset(),Dt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ae._getDrawingBufferColorSpace(t),e.unpackColorSpace=ae._getUnpackColorSpace()}};var se=(n=0,t=0,e=0)=>new j(n,t,e),nc={},xt=Math.PI,sc=n=>Array.isArray(n)?n:nc[n]??(nc[n]=new $t(n).toArray()),$h=(n,t,e)=>(n=sc(n),t=sc(t),[0,1,2].map(i=>n[i]+(t[i]-n[i])*e)),Ui=(n,t=0,e=1)=>Math.min(e,Math.max(t,n)),ys=(n,t,e)=>(e=Ui((e-n)/(t-n)),e*e*(3-2*e)),Y0=(n,t,e,i,s)=>.5*(2*t+(e-n)*s+(2*n-5*t+4*e-i)*s*s+(3*t-n-3*e+i)*s*s*s);function wo(n,t){let e=n.length-1,i=Math.min(e-1,Math.floor(t*e)),s=t*e-i,r=a=>n[Ui(a,0,e)];return n[0].map((a,o)=>Y0(r(i-1)[o],r(i)[o],r(i+1)[o],r(i+2)[o],s))}var Kh=n=>n.reduce((t,e,i)=>{let s=n[(i+1)%n.length];return t+e[0]*s[1]-s[0]*e[1]},0)/2,ic=n=>Kh(n)<0?[...n].reverse():n,di=(n,t)=>n.map((e,i)=>{let s=n.length,r=n[(i-1+s)%s],a=n[(i+1)%s],o=(g,w)=>{let m=w[1]-g[1],h=-(w[0]-g[0]),C=Math.hypot(m,h)||1;return[m/C,h/C]},l=o(r,e),c=o(e,a),f=l[0]+c[0],p=l[1]+c[1],u=Math.hypot(f,p)||1;f/=u,p/=u;let d=t/Math.max(.45,f*l[0]+p*l[1]);return[e[0]+f*d,e[1]+p*d]}),Qh=(n,t,e=0,i=0)=>[[e-n/2,i],[e+n/2,i],[e+n/2,i+t],[e-n/2,i+t]],dn=(n,t,e,i=0,s=0,r=4)=>{let a=[];return[[n/2-e,t-e,0],[-n/2+e,t-e,1],[-n/2+e,e,2],[n/2-e,e,3]].forEach(([o,l,c])=>{for(let f=0;f<=r;f++){let p=(c+f/r)*xt/2;a.push([i+o+Math.cos(p)*e,s+l+Math.sin(p)*e])}}),a},_n=(n,t=0,e=0,i=20)=>Array.from({length:i},(s,r)=>[t+Math.cos(r/i*2*xt)*n,e+Math.sin(r/i*2*xt)*n]),Ms=(n,t,e=0,i=0,s=9)=>{let r=n/2,a=[[e-r,i],[e+r,i]];for(let o=0;o<=s;o++){let l=o/s*xt;a.push([e+Math.cos(l)*r,i+t-r+Math.sin(l)*r])}return a},Di=class{constructor(){this.p=[],this.n=[],this.c=[],this.l=[],this.i=[],this.m=new oe,this.stack=[],this.k=0,this.g=0,this.r=0,this.part=0,this.q=[]}push(t=0,e=0,i=0,s=0,r=0,a=0,o=1){this.stack.push(this.m.clone());let l=new oe().makeRotationY(s);return r&&l.multiply(new oe().makeRotationX(r)),a&&l.multiply(new oe().makeRotationZ(a)),l.scale(Array.isArray(o)?se(...o):se(o,o,o)).setPosition(t,e,i),this.m.multiply(l),this}pop(){return this.m=this.stack.pop(),this}in(t,e){return this.push(...t),e(),this.pop()}as(t,e,i=0){let s=this.k,r=this.g;return this.k=t,this.g=i,e(),this.k=s,this.g=r,this}v(t,e,i){t.applyMatrix4(this.m),e.transformDirection(this.m),this.p.push(t.x,t.y,t.z),this.n.push(e.x,e.y,e.z),i=sc(i);let s=r=>Math.round(255*(r<=.0031308?12.92*r:1.055*Math.pow(r,1/2.4)-.055));return this.c.push(s(i[0]),s(i[1]),s(i[2]),this.k),this.l.push(0,Math.round(this.g*255),Math.round(this.r*255),0),this.q.push(this.part),this.p.length/3-1}tri(...t){this.i.push(...t)}grid(t,e,i,s,{wrap:r=!0,flip:a=!1}={}){let o=[],l=typeof s=="function"?s:()=>s,c=t+1;for(let u=0;u<=e;u++)for(let d=0;d<=t;d++)o.push(se(...i(d/t,u/e)));let f=o.map((u,d)=>{let g=d%c,w=d/c|0,m=r?g?g-1:t-1:Math.max(0,g-1),h=r?g<t?g+1:1:Math.min(t,g+1),C=o[w*c+h].clone().sub(o[w*c+m]),N=o[Math.min(e,w+1)*c+g].clone().sub(o[Math.max(0,w-1)*c+g]),T=C.cross(N);return T.lengthSq()<1e-14?null:T.normalize()});for(let u=0;u<f.length;u++)if(!f[u]){let d=u/c|0,g=d?d-1:d+1,w=se();for(let m=0;m<t;m++)f[g*c+m]&&w.add(f[g*c+m]);f[u]=w.normalize()}let p=o.map((u,d)=>this.v(u,a?f[d].negate():f[d],l(d%c/t,(d/c|0)/e)))[0];for(let u=0;u<e;u++)for(let d=0;d<t;d++){let g=p+u*c+d,w=g+1,m=g+c,h=m+1;a?this.tri(g,m,w,w,m,h):this.tri(g,w,m,w,h,m)}return this}ball(t,e,i,s,r,a=10,o=7,l){let[c,f,p]=Array.isArray(s)?s:[s,s,s];return this.grid(a,o,(u,d)=>{let g=u*xt*2,w=(d-.5)*xt,m=l?l(g,w):1;return[t+Math.sin(g)*Math.cos(w)*c*m,e+Math.sin(w)*f*m,i+Math.cos(g)*Math.cos(w)*p*m]},r)}tube(t,e,i,{seg:s=7,n:r=(t.length-1)*4,cap:a=[1,1],cp:o=2,rt:l}={}){e=(Array.isArray(e)?e:[e,e]).map(w=>Array.isArray(w)?w:[w,w]);let c=se(...t.at(-1)).sub(se(...t[0])),f=l?se(...l):Math.abs(c.x)<.75*c.length()?se(1,0,0):se(0,0,1),p=[],u=[];for(let w=0;w<=r;w++)p.push(se(...wo(t,w/r)));for(let w=0;w<=r;w++)u.push(p[Math.min(r,w+1)].clone().sub(p[Math.max(0,w-1)]).normalize());let d=[];for(let w=0;w<=r;w++){f=f.clone().addScaledVector(u[w],-f.dot(u[w])).normalize();let m=u[w].clone().cross(f),[h,C]=wo(e,w/r),N={o:p[w],r:f,b:m,rx:h,rz:C},T=(E,I)=>{let B=I/o*xt/2,v=Math.min(h,C);d.push({...N,o:p[w].clone().addScaledVector(u[w],E*Math.sin(B)*v),rx:h*Math.cos(B),rz:C*Math.cos(B)})};if(!w&&a[0])for(let E=o;E>0;E--)T(-1,E);if(d.push(N),w===r&&a[1])for(let E=1;E<=o;E++)T(1,E)}let g=d.length-1;return this.grid(s,g,(w,m)=>{let h=d[Math.round(m*g)],C=w*xt*2,N=h.o.clone().addScaledVector(h.r,Math.cos(C)*h.rx).addScaledVector(h.b,Math.sin(C)*h.rz);return[N.x,N.y,N.z]},i)}box(t,e,i,s,r=0,a=0,o=0,{r:l=.06,k:c=l>.012?1:0,ry:f=0,rx:p=0,rz:u=0}={}){let d=[t/2,e/2,i/2];l=Math.min(l,...d),this.push(r,a,o,f,p,u);let g=w=>{if(!c)return[-d[w],d[w]];let m=[];for(let h=0;h<=c;h++)m.push(-d[w]+l*h/c);for(let h=c;h>=0;h--)m.push(d[w]-l*h/c);return m};for(let[w,m,h]of[[0,1,2],[1,2,0],[2,0,1]])for(let C of[1,-1]){let N=g(w),T=g(m),E=N.length,I=-1;for(let B of T)for(let v of N){let L=[0,0,0];L[w]=v,L[m]=B,L[h]=C*d[h];let F=L.map((Z,k)=>Ui(Z,l-d[k],d[k]-l)),z=c?se(...L).sub(se(...F)).normalize():se(...L.map((Z,k)=>k===h?C:0)),q=this.v(c?se(...F).addScaledVector(z,l):se(...L),z,s);I<0&&(I=q)}for(let B=0;B<T.length-1;B++)for(let v=0;v<E-1;v++){let L=I+B*E+v,F=L+1,z=L+E,q=z+1;C>0?this.tri(L,F,z,F,q,z):this.tri(L,z,F,F,z,q)}}return this.pop()}turn(t,e,i=0,s=0,r=0,{seg:a=16,a0:o=0,a1:l=2*xt}={}){let c=t.slice(1).map((f,p)=>{let u=t[p],d=Math.hypot(f[0]-u[0],f[1]-u[1])||1;return[(f[1]-u[1])/d,-(f[0]-u[0])/d]});return c.forEach((f,p)=>{let u=typeof e=="function"?e(p):e,d=m=>{let h=c[m];if(!h||f[0]*h[0]+f[1]*h[1]<.6)return f;let C=f[0]+h[0],N=f[1]+h[1],T=Math.hypot(C,N);return[C/T,N/T]},g=[[t[p],d(p-1)],[t[p+1],d(p+1)]],w=-1;for(let[m,h]of g)for(let C=0;C<=a;C++){let N=o+C/a*(l-o),T=this.v(se(i+Math.sin(N)*m[0],s+m[1],r+Math.cos(N)*m[0]),se(Math.sin(N)*h[0],h[1],Math.cos(N)*h[0]),u);w<0&&(w=T)}for(let m=0;m<a;m++){let h=w+m,C=h+1,N=h+a+1;t[p][0]>1e-6&&this.tri(h,C,N),t[p+1][0]>1e-6&&this.tri(C,N+1,N)}}),this}drum(t,e,i,s=0,r=0,a=0,{b:o=Math.min(.06,e/2.2,t/2),seg:l=16,r2:c=t}={}){return this.turn([[t,0],[c,e-o],[c-o*.3,e-o*.3],[c-o,e],[0,e]],i,s,r,a,{seg:l})}plate(t,e,i,s,r=0,a=0,o=0,{b:l=Math.min(.03,i/2),side:c,ry:f=0,rx:p=0,rz:u=0,back:d=!1}={}){t=ic(t);let g=(e||[]).map(E=>[...ic(E)].reverse()),w=E=>E.map(I=>new ie(...I));this.push(r,a,o,f,p,u);let m=l?di(t,-l):t,h=g.map(E=>l?di(E,-l):E),C=hs.triangulateShape(w(m),h.map(w)),N=[m,...h].flat(),T=N.map(E=>this.v(se(E[0],E[1],i/2),se(0,0,1),s));for(let E of C)this.tri(T[E[0]],T[E[1]],T[E[2]]);if(d){let E=N.map(I=>this.v(se(I[0],I[1],-i/2),se(0,0,-1),c||s));for(let I of C)this.tri(E[I[0]],E[I[2]],E[I[1]])}return i>0&&[t,...g].forEach((E,I)=>{let B=[m,...h][I],v=E.length;for(let L=0;L<v;L++){let F=(L+1)%v,z=E[L],q=E[F],Z=q[0]-z[0],k=q[1]-z[1],Y=Math.hypot(Z,k);if(Y<1e-5)continue;let y=k/Y,_=-Z/Y,M=()=>se(y,_,0),b=()=>se(y*.7,_*.7,.7),A=[this.v(se(z[0],z[1],i/2-l),M(),c||s),this.v(se(z[0],z[1],-i/2),M(),c||s),this.v(se(q[0],q[1],-i/2),M(),c||s),this.v(se(q[0],q[1],i/2-l),M(),c||s)];if(this.tri(A[0],A[1],A[2],A[0],A[2],A[3]),l){let R=B[L],W=B[F],lt=[this.v(se(z[0],z[1],i/2-l),b(),s),this.v(se(q[0],q[1],i/2-l),b(),s),this.v(se(W[0],W[1],i/2),b(),s),this.v(se(R[0],R[1],i/2),b(),s)];this.tri(lt[0],lt[1],lt[2],lt[0],lt[2],lt[3])}}}),this.pop()}land(t,e,i,s,r,{b:a=.14,cell:o=.6,k:l=3,sk:c=0}={}){t=ic(t.map(([F,z])=>[F,-z]));let f=di(t,-a),p=()=>se(0,1,0),u=(F,z,q,Z)=>{let k=[];for(let Y=0;Y<F.length;Y++){let y=F[Y],_=F[(Y+1)%F.length],M=(y[z]-q)*Z>=0,b=(_[z]-q)*Z>=0;if(M&&k.push(y),M!==b){let A=(q-y[z])/(_[z]-y[z]),R=[y[0]+(_[0]-y[0])*A,y[1]+(_[1]-y[1])*A];R[z]=q,k.push(R)}}return k},d=f.map(F=>F[0]),g=f.map(F=>F[1]),w=Math.floor(Math.min(...d)/o),m=Math.ceil(Math.max(...d)/o),h=Math.floor(Math.min(...g)/o),C=Math.ceil(Math.max(...g)/o),N=this.k,T=new Map;this.k=l;let E=F=>{let z=F[0].toFixed(3)+","+F[1].toFixed(3),q=T.get(z);return q===void 0&&(q=this.v(se(F[0],i,-F[1]),p(),s),T.set(z,q)),q};for(let F=w;F<m;F++){let z=u(u(f,0,F*o,1),0,(F+1)*o,-1);if(!(z.length<3))for(let q=h;q<C;q++){let Z=u(u(z,1,q*o,1),1,(q+1)*o,-1).filter((Y,y,_)=>{let M=_[(y+1)%_.length];return Math.hypot(Y[0]-M[0],Y[1]-M[1])>1e-5});if(Z.length<3||Math.abs(Kh(Z))<1e-6)continue;let k=Z.map(E);for(let Y of hs.triangulateShape(Z.map(y=>new ie(...y)),[])){let[y,_,M]=Y.map(A=>Z[A]),b=(_[0]-y[0])*(M[1]-y[1])-(M[0]-y[0])*(_[1]-y[1]);Math.abs(b)<1e-9||(b>0?this.tri(k[Y[0]],k[Y[1]],k[Y[2]]):this.tri(k[Y[0]],k[Y[2]],k[Y[1]]))}}}let I=di(t,-a*.3),B=[[t,e,0],[t,i-a,.15],[I,i-a*.3,.7],[f,i,1]],v=t.length,L=[];B.forEach(([F,z,q],Z)=>{this.k=Z>1?l:c,F.forEach((k,Y)=>{let y=t[(Y-1+v)%v],_=t[(Y+1)%v],M=_[1]-y[1],b=-(_[0]-y[0]),A=Math.hypot(M,b)||1,R=Math.sqrt(1-q*q);L.push(this.v(se(k[0],z,-k[1]),se(M/A*R,q,-b/A*R),Z>1?s:r))})});for(let F=0;F<3;F++)for(let z=0;z<v;z++){let q=(z+1)%v,Z=L[F*v+z],k=L[F*v+q],Y=L[(F+1)*v+z],y=L[(F+1)*v+q];this.tri(Z,k,Y,k,y,Y)}return this.k=N,this}ribbon(t,e,i,s,r,{h:a=.1,k:o=4,closed:l=!1}={}){let c=[[-i/2,-a],[-i/2,-.03],[-i/2+.04,0],[-i/6,0],[i/6,0],[i/2-.04,0],[i/2,-.03],[i/2,-a]],f=this.k,p=d=>{let g=d/e,w=t(l?g%1:g),m=t(l?(g+.998)%1:Math.max(0,g-.004)),h=t(l?(g+.002)%1:Math.min(1,g+.004)),C=Math.hypot(h[0]-m[0],h[2]-m[2])||1;return[w,(h[2]-m[2])/C,-(h[0]-m[0])/C]},u=Array.from({length:e+1},(d,g)=>p(g));for(let[d,g,w]of[[0,2,1],[2,5,0],[5,7,1]]){this.k=w?0:o;let m=g-d,h=-1;for(let[C,N,T]of u)for(let E=d;E<=g;E++){let[I,B]=c[E],v=w?se(N*Math.sign(I),.35,T*Math.sign(I)).normalize():se(0,1,0),L=this.v(se(C[0]+N*I,C[1]+B,C[2]+T*I),v,w?r:s);h<0&&(h=L)}for(let C=0;C<e;C++)for(let N=0;N<m;N++){let T=h+C*(m+1)+N;this.tri(T,T+m+1,T+1,T+1,T+m+1,T+m+2)}}return this.k=f,this}build(){let t=new Fe,e=this.p.length/3;t.setAttribute("position",new Se(new Float32Array(this.p),3));let i=new Int8Array(e*4);for(let s=0;s<e;s++)for(let r=0;r<3;r++)i[s*4+r]=Math.round(this.n[s*3+r]*127);return t.setAttribute("normal",new Se(i,4,!0)),t.setAttribute("aC",new Se(new Uint8Array(this.c),4)),t.setAttribute("aL",new Se(new Uint8Array(this.l),4,!0)),t.setAttribute("aP",new Se(new Uint8Array(this.q),1)),t.setIndex(new Se(new Uint32Array(this.i),1)),t}};var mr=9,On=()=>{mr=mr+1831565813|0;let n=Math.imul(mr^mr>>>15,1|mr);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296},gr=n=>n[Math.floor(On()*n.length)],Ss=(n,t)=>n+(t-n)*On(),de={win:1,lamp:2,grass:3,pave:4,fall:5,flag:6,leaf:7,screen:8,tar:9},D={white:"#fffaf2",cream:"#ffeccd",sand:"#ffdfa6",blue:"#1f35e0",sky:"#6cc3f7",navy:"#1b2360",lime:"#c9f04d",coral:"#ff6b4f",red:"#f0412f",yellow:"#ffc531",orange:"#ff9a3c",pink:"#ff7fa8",plum:"#8a5cf0",teal:"#12a594",mint:"#8fe0c0",green:"#43b75f",leaf2:"#6fd06a",leaf3:"#2f9e58",brown:"#a9663c",dark:"#6e3f2a",steel:"#c9d2e4",glass:"#8ed2ff",ink:"#10131f"},Wt=.52,Xe=1.2,jh=1.72,To=8,_r=7.5,pi=.15,Z0=n=>[9.15*(1+.022*Math.sin(3*n+.6)+.014*Math.sin(5*n+2)),8.95*(1+.02*Math.sin(3*n+.6)+.016*Math.sin(4*n+1))],mi=n=>1.75+.42*Math.sin(n*.55+.7),Ao=.8,Je=[6.7,9.25,1.95],Bn=n=>{let t=n*2*xt,e=Math.sin(t)*To,i=pi+Math.cos(t)*_r,s=Math.abs(i-mi(e));return[e,Wt+.05+.3*ys(1.9,.3,s),i]};var we={clinic:{at:[-.25,jh,-3.15],ry:0,top:7,r:3.7,cy:2.9,pitch:.3},syllabus:{at:[-4.75,Xe,-3.75],ry:.16,top:3.95,r:2.45,cy:1.55,pitch:.46},certificate:{at:[4.3,Xe,-3.7],ry:-.16,top:4.5,r:2.6,cy:1.75,pitch:.3},doctors:{at:[-5.1,Wt,-.55],ry:.14,top:3.35,r:2,cy:1.4,pitch:.3},parents:{at:[4.75,Wt,-.35],ry:-.1,top:3.15,r:2.1,cy:1.05,pitch:.42},fees:{at:[-4.7,Wt,4.75],ry:.12,top:3.3,r:1.95,cy:1.3,pitch:.32},questions:{at:[-1.55,Wt,4.55],ry:0,top:3.35,r:1.8,cy:1.45,pitch:.28},free:{at:[1.55,Wt,4.85],ry:-.06,top:2.75,r:2,cy:1.05,pitch:.34},contact:{at:[4.75,Wt,4.45],ry:-.16,top:2.75,r:1.55,cy:1.15,pitch:.26},week:{at:[-2.75,Wt,6.02],ry:-.16,top:2,r:2.1,cy:.85,pitch:.34},online:{at:[6.7,.42,9.15],ry:-.12,top:3.05,r:2,cy:1.15,pitch:.3}};function*tu(n,t){let e=[],i=[],s=[],r=[[0,0,0,0]],a=(y,_,M)=>{let b=n.m.elements;return[b[0]*y+b[4]*_+b[8]*M+b[12],b[1]*y+b[5]*_+b[9]*M+b[13],b[2]*y+b[6]*_+b[10]*M+b[14]]},o=(y,_,M,b,A,R)=>{let W=n.part;W||(r.push([...a(y,_,M),b,R]),n.part=r.length-1),A(),n.part=W},l=(y,_,M,b=1.5,A=1,R=.9)=>e.push([...a(y,_,M),b,A,R,n.part]),c=(y,_,M,b={},A=0)=>{let R=a(y,A,_),W=n.m.elements;i.push({p:R,ry:M+Math.atan2(W[8],W[10]),...b})},f=(y,_,M=1)=>{n.r=On(),n.as(y,_,M)},p=(y,_,M,b,A,R=D.white,{kind:W="arch",glass:lt=D.glass,on:gt=On()<.8?1:0,bar:ft=1,sill:It=0,d:J=.1}={})=>n.in([y,_,M],()=>{let it=W==="arch"?Ms(b,A,0,0,7):W==="circle"?_n(b/2,0,A/2,14):dn(b,A,.05,0,0,2),Tt=Math.min(.075,b*.17);n.plate(di((it[0][0]<0&&W==="arch",it),Tt),[it],J,R,0,0,J/2-.01,{b:.018}),f(de.win,()=>n.plate(it,null,0,lt,0,0,.02,{b:0}),gt),ft&&(n.box(.03,A*.94,.03,R,0,A/2,.035,{r:0}),A>b*1.15&&n.box(b*.92,.03,.03,R,0,A*.5,.035,{r:0})),It&&n.box(b+Tt*2.6,.06,.13,R,0,-Tt,.07,{r:.02})}),u=(y,_,M,b,A,R,W=D.white)=>n.in([y,_,M],()=>{let lt=Ms(b,A,0,0,8);n.plate(di(lt,.085).map(([gt,ft])=>[gt,ft<=.001?-.12:ft]),[lt.map(([gt,ft])=>[gt,Math.max(-.03,ft)])],.16,W,0,0,.06,{b:.02}),n.plate(lt,null,.05,R,0,0,0,{b:.012}),n.ball(b*.26,A*.42,.05,.03,D.yellow,6,4),n.box(b+.34,.07,.3,W,0,.02,.2,{r:.025})}),d=(y,_,M,b,A,R,W=D.white,lt=Math.max(4,Math.round(b/.24)))=>n.in([y,_,M],()=>{let gt=b/lt;for(let ft=0;ft<lt;ft++){let It=ft%2?W:R,J=(ft-(lt-1)/2)*gt;n.in([J,0,0],()=>{n.box(gt*1,.055,Math.hypot(A,.26),It,0,-.13,A/2,{r:0,rx:Math.atan2(.26,A)}),n.turn([[0,-.001],[gt/2,0],[gt/2,.06]].map(([it,Tt])=>[it,Tt]),It,0,-.29,A-.015,{seg:6}),n.box(gt,.09,.05,It,0,-.27,A,{r:0})})}}),g=(y,_,M,b,A=gr([D.green,D.leaf2,D.leaf3]))=>n.as(de.leaf,()=>n.ball(y,_+b*.5,M,[b,b*.82,b],A,8,5)),w=(y,_,M,b=1,A=0)=>o(y,_,M,.55*b,()=>n.in([y,_,M,On()*6,0,0,b],()=>{let R=[[D.leaf3,D.green,D.leaf2],["#ff8fb0","#ffa9c2","#f7749c"],["#ff9f3e","#ffb84f","#f5823a"]][A];n.tube([[0,0,0],[.02,.42,0],[0,.8,0]],[.11,.08,.07],D.dark,{seg:6,n:3,cap:[0,0]}),n.as(de.leaf,()=>{for(let[W,lt,gt,ft,It]of[[0,1.12,0,.46,0],[.28,.88,.12,.31,1],[-.27,.92,-.08,.32,1],[.02,.86,-.28,.28,0],[-.04,1.42,.05,.3,2],[-.06,.9,.27,.28,2]])n.ball(W,lt,gt,[ft,ft*.88,ft],R[It],9,6)})})),m=(y,_,M,b=1)=>o(y,_,M,.5*b,()=>n.in([y,_,M,On()*6,0,0,b],()=>{n.tube([[0,0,0],[.1,.8,0],[.02,1.6,.08]],[.09,.07,.055],D.brown,{seg:6,n:6}),n.as(de.leaf,()=>{for(let A=0;A<7;A++){let R=A/7*2*xt,W=.72;n.tube([[.02,1.6,.08],[.02+Math.sin(R)*W*.55,1.86,.08+Math.cos(R)*W*.55],[.02+Math.sin(R)*W,1.48,.08+Math.cos(R)*W]],[[.04,.03],[.13,.035],[.01,.01]],A%2?D.green:D.leaf3,{seg:5,n:5,cp:1})}})})),h=(y,_,M,b=1)=>o(y,_,M,.12,()=>n.in([y,_,M,0,0,0,b],()=>{n.turn([[.09,0],[.09,.05],[.035,.12],[.028,.95],[.07,.98]],D.navy,0,0,0,{seg:7}),f(de.lamp,()=>n.ball(0,1.08,0,.125,"#fff3d2",8,6)),n.turn([[.13,0],[.03,.09],[0,.1]],D.navy,0,1.15,0,{seg:7}),l(0,1.08,0,1.6,1,1.5)})),C=(y,_,M,b=.75,A=D.orange)=>n.in([y,0,_,M],()=>{n.box(b,.06,.24,A,0,.24,0,{r:.02}),n.box(b,.2,.05,A,0,.41,-.11,{r:.02});for(let R of[-1,1])n.box(.06,.24,.2,D.navy,R*b*.38,.12,0,{r:0})}),N=(y,_,M,b=1,A=D.coral)=>n.in([y,_,M,0,0,0,b],()=>{n.turn([[.1,0],[.15,.2],[.17,.2],[.17,.25],[0,.25]],A,0,0,0,{seg:8}),g(0,.24,0,.18)}),T=(y,_,M,b,A,R=.8)=>n.in([y,_,M,0,0,0,b],()=>{n.turn([[.028,0],[.02,R]],D.white,0,0,0,{seg:5}),n.ball(0,R+.02,0,.045,D.yellow,6,4),n.as(de.flag,()=>{for(let W of[0,1])n.grid(8,2,(lt,gt)=>[.02+lt*.52,R-.02-gt*.3*(1-.12*lt),0],A,{wrap:!1,flip:!!W})})}),E=(y,_,M,b,A=.012,R=.55)=>s.push([...a(y,A,_),M,b,R,Math.atan2(n.m.elements[8],n.m.elements[10]),n.part]);yield;let I=(y=0,_=96)=>Array.from({length:_},(M,b)=>{let A=b/_*2*xt,[R,W]=Z0(A);return[Math.cos(A)*(R-y),Math.sin(A)*(W-y)]}),B=(y,_,M)=>{let b=I(_,160),A=b.filter(([J,it])=>y*(it-mi(J))>Ao+M),R=A.findIndex((J,it)=>{let Tt=A[(it-1+A.length)%A.length];return Math.hypot(J[0]-Tt[0],J[1]-Tt[1])>1.2}),W=[...A.slice(R),...A.slice(0,R)],lt=W.at(-1)[0],gt=W[0][0],ft=[];for(let J=1;J<30;J++){let it=lt+(gt-lt)*J/30;ft.push([it,mi(it)+y*(Ao+M)])}let It=[...W,...ft];for(let J=0;J<2;J++)It=It.map((it,Tt)=>{let Bt=It[(Tt-1+It.length)%It.length],Et=It[(Tt+1)%It.length];return[it[0]*.5+(Bt[0]+Et[0])*.25,it[1]*.5+(Bt[1]+Et[1])*.25]});return It};for(let y of[-1,1])n.land(B(y,0,0),-.75,.24,D.sand,"#f2b877",{k:0,cell:1.1,b:.12}),n.land(B(y,.42,.2),.1,Wt,"#7edb74","#e9a765",{b:.12,cell:.5});{let y=Array.from({length:60},(_,M)=>{let b=M/60*2*xt,A=Math.pow(Math.abs(Math.cos(b)),.75)*Math.sign(Math.cos(b)),R=Math.pow(Math.abs(Math.sin(b)),.75)*Math.sign(Math.sin(b));return[-.05+A*6.1,-3.75+R*2.55]});n.land(y,Wt-.1,Xe,"#8fe07c","#f0b06c",{cell:.5}),n.land(_n(3.2,-.25,-3.15,44),Xe-.1,jh,"#a4e887","#f7bd7a",{cell:.5});for(let _=0;_<13;_++){let M=-4.9+_*.8;if(Math.abs(M+.25)<1.3)continue;let b=(M+.05)/6.1,A=Math.pow(Math.max(0,1-Math.pow(Math.abs(b),2/.75)),.375),R=-3.75+Math.pow(A,1)*2.55;n.in([M,Xe-.5,R-.02,-b*Math.abs(b)*.5],()=>n.plate(Ms(.42,.36,0,0,7),null,.08,"#d98a52",0,0,0))}}n.land(_n(Je[2],Je[0],Je[1],36),-.6,.2,D.sand,"#f2b877",{k:0,cell:1.1,b:.12}),n.land(_n(Je[2]-.34,Je[0],Je[1],34),.1,.42,"#7edb74","#e9a765",{b:.12,cell:.5}),n.ribbon(Bn,150,1,"#59638f",D.white,{k:de.tar,closed:!0,h:.12});for(let y=0;y<64;y++){let _=Bn(y/64),M=Bn((y+.38)/64);y%1===0&&n.ribbon(b=>[_[0]+(M[0]-_[0])*b,_[1]+(M[1]-_[1])*b+.012,_[2]+(M[2]-_[2])*b],1,.06,D.white,D.white,{k:0,h:.012})}for(let y of[-1,1]){let _=y*7.72,M=mi(_);for(let b of[-.6,.6]){let R=gt=>{let ft=Bn(((y>0?.25:.75)+(gt-.5)*.115*1+1)%1),It=Math.hypot(ft[0]/To,(ft[2]-pi)/_r);return[ft[0]*(1+b/To),ft[1],pi+(ft[2]-pi)*(1+b/_r)]},W=.5+-1*(M-pi)/_r/(2*xt)/.115*(y>0?1:-1),lt=gt=>R(W+(gt-.5)*.95);n.tube(Array.from({length:9},(gt,ft)=>{let It=lt(ft/8);return[It[0],It[1]+.12+.62*Math.sin(ft/8*xt),It[2]]}),.075,D.red,{seg:7,n:18});for(let gt=1;gt<8;gt++){let ft=lt(gt/8),It=.12+.62*Math.sin(gt/8*xt);n.tube([[ft[0],ft[1]-.05,ft[2]],[ft[0],ft[1]+It,ft[2]]],.028,D.red,{seg:5,n:1,cap:[0,0]})}}}let v=(y,_)=>Wt+.03,L=(y,_=.62,M="#ffe9c4")=>n.ribbon(b=>wo(y,b),y.length*5,_,M,"#f0c68e",{h:.06}),F=(y,_)=>{let M=mi(y),b=A=>{let R=A*2-1;return[y,Wt+.04+.42*(1-R*R),M+R*1.35]};n.ribbon(b,14,.74,"#ffe3b0",_,{h:.16});for(let A of[-1,1]){n.tube([0,.25,.5,.75,1].map(R=>{let W=b(R);return[W[0]+A*.36,W[1]+.3,W[2]]}),.045,_,{seg:6,n:12});for(let R=0;R<7;R++){let W=b(R/6);n.tube([[W[0]+A*.36,W[1]-.03,W[2]],[W[0]+A*.36,W[1]+.3,W[2]]],.026,D.white,{seg:5,n:1,cap:[0,0]})}}};F(-1.55,D.coral),F(3.1,D.teal),L([[-1.55,v(),.7],[-1.4,v(),.5],[-.6,v(),.1],[-.25,v(),-.5]],.8),L([[3.1,v(),.7],[2.6,v(),.45],[1.2,v(),.1],[-.2,v(),-.35]]),L([[-3.9,v(),.55],[-2.8,v(),.35],[-1.4,v(),.35]],.55),L([[3.35,v(),-.1],[2.8,v(),.25],[2.4,v(),.35]],.55),L([[-1.55,v(),2.85],[-1.55,v(),3.3],[-1.55,v(),3.5]],.8),L([[3.1,v(),2.85],[3.2,v(),3.9],[3.05,v(),5.6],[2.75,v(),6.8]]),L([[-4.75,v(),5.95],[-3.95,v(),5.35],[-2.8,v(),5.05],[-1.5,v(),5.75],[1.2,v(),6.05],[3,v(),5.75],[4.75,v(),5.35]],.66),L([[-1.55,v(),3],[-2.5,v(),3.45],[-2.85,v(),4.3],[-2.8,v(),5]],.55),L([[-5.2,Xe+.03,-1.95],[-3.4,Xe+.03,-1.75],[-2.7,Xe+.03,-1.9]],.5),L([[4.3,Xe+.03,-2.3],[3.2,Xe+.03,-1.8],[2.5,Xe+.03,-1.95]],.5);for(let y=0;y<9;y++)n.box(1.7-y*.02,.16,.24,y%2?D.white:D.cream,-.25,Wt+.05+y*.135,-.75-y*.17,{r:.03});for(let y of[-1,1])for(let _=0;_<4;_++)N(-.25+y*1.05,Wt+(_+.4)*.3,-.75-_*.42,.8,_%2?D.blue:D.coral);{let y=[4.15,.57,7.15],_=[5.5,.47,8.95],M=R=>[y[0]+(_[0]-y[0])*R,y[1]+(_[1]-y[1])*R+.46*Math.sin(R*xt),y[2]+(_[2]-y[2])*R];n.ribbon(M,16,.68,"#ffe3b0",D.plum,{h:.15});let b=[_[2]-y[2],-(_[0]-y[0])],A=Math.hypot(...b);for(let R of[-1,1])n.tube([0,.25,.5,.75,1].map(W=>{let lt=M(W);return[lt[0]+b[0]/A*R*.33,lt[1]+.3,lt[2]+b[1]/A*R*.33]}),.045,D.plum,{seg:6,n:14});for(let R of[-1,1])for(let W=0;W<7;W++){let lt=M(W/6),gt=lt[0]+b[0]/A*R*.33,ft=lt[2]+b[1]/A*R*.33;n.tube([[gt,lt[1]-.03,ft],[gt,lt[1]+.3,ft]],.026,D.white,{seg:5,n:1,cap:[0,0]})}}let z=(y,_)=>{let M=we[y];o(...M.at,M.r*.72,()=>n.in([...M.at,M.ry],()=>_(M)),y)};yield,z("clinic",()=>{let y=[2.3,1.92,1.54,1.16],_=1.12;E(0,0,6.6,6.6,.012,.5),n.drum(2.78,.16,D.cream,0,0,0,{seg:40}),y.forEach((M,b)=>{let A=.14+b*_,R=[13,11,9,7][b],W=[["#ffb08a","#ffd27a"],["#8fd8c8","#bfe6ff"],["#ffd27a","#ffb3c8"],["#bfc8ff","#ffd9a8"]][b];n.turn([[M-.06,A],[M-.06,A+_]],D.white,0,0,0,{seg:36});for(let gt=0;gt<R;gt++){let ft=(gt+(b%2?.5:0))/R*2*xt;b===0&&gt===0||n.in([Math.sin(ft)*(M-.07),A+.1,Math.cos(ft)*(M-.07),ft],()=>p(0,0,0,2*M*Math.sin(xt/R)*.62,.72,D.white,{glass:W[gt%2],on:On()<.92?1:0,bar:0,d:.17}))}n.turn([[M-.1,A+_-.13],[M+.2,A+_-.13],[M+.27,A+_-.07],[M+.27,A+_+.12],[M+.2,A+_+.17],[M+.1,A+_+.17],[M+.08,A+_+.06],[0,A+_+.06]],D.white,0,0,0,{seg:40}),n.turn([[M+.275,A+_-.05],[M+.29,A+_-.03],[M+.29,A+_+.04],[M+.275,A+_+.06]],D.blue,0,0,0,{seg:40});let lt=Math.round(M*11);for(let gt=0;gt<lt;gt++){let ft=(gt+Ss(-.2,.2))/lt*2*xt,It=M+.1,J=Ss(.13,.21);g(Math.sin(ft)*It,A+_+.1,Math.cos(ft)*It,J),gt%3===0&&n.as(de.leaf,()=>n.ball(Math.sin(ft)*(It+.12),A+_+.24,Math.cos(ft)*(It+.12),.07,gr([D.pink,D.yellow,D.white,D.coral]),6,4)),gt%4===1&&n.as(de.leaf,()=>n.tube([[Math.sin(ft)*(M+.24),A+_+.16,Math.cos(ft)*(M+.24)],[Math.sin(ft)*(M+.33),A+_-.02,Math.cos(ft)*(M+.33)],[Math.sin(ft)*(M+.32),A+_-Ss(.3,.5),Math.cos(ft)*(M+.32)]],[.07,.08,.03],gr([D.green,D.leaf3]),{seg:5,n:4,cp:1}))}});{let A=.14+4*_,R=lt=>{let gt=.62+lt*1.55*2*xt,ft=2.86-lt*1.22;return[Math.sin(gt)*ft,.12+(A-.12)*ys(-.04,1.04,lt),Math.cos(gt)*ft,gt]},W=(lt,gt,ft,It,J,it)=>n.grid(110,1,(Tt,Bt)=>{let[Et,Jt,ve,qt]=R(Tt),ne=Bt?ft:lt,ce=Bt?It:gt;return[Et+Math.sin(qt)*ne,Jt+ce,ve+Math.cos(qt)*ne]},J,{wrap:!1,flip:it});W(-.24,0,.22,0,"#ffe2ae",1),W(.22,-.14,.22,.2,D.white,1),W(.15,.2,.15,0,D.white,1),W(.15,.2,.22,.2,D.white,1),W(.225,-.05,.225,.03,D.blue,1),W(.22,-.14,-.24,-.14,"#e8ddf5",1),W(-.24,-.14,-.24,0,D.white,1)}n.in([0,.14+4*_+.05,0],()=>{n.drum(.95,.2,D.white,0,0,0,{seg:24});for(let M=0;M<8;M++){let b=(M+.5)/8*2*xt;n.tube([[Math.sin(b)*.78,.18,Math.cos(b)*.78],[Math.sin(b)*.78,.72,Math.cos(b)*.78]],.075,D.white,{seg:6,n:1,cap:[0,0]})}f(de.win,()=>n.drum(.62,.56,"#ffe9a8",0,.18,0,{seg:18})),n.turn([[.7,0],[.98,.02],[1.02,.1],[.96,.17],[.8,.19]],D.white,0,.7,0,{seg:28}),f(de.lamp,()=>n.grid(28,8,(M,b)=>{let A=M*2*xt,R=b*xt/2,W=Math.cos(R)*.82*(1+.05*Math.sin(R*2));return[Math.sin(A)*W,.87+Math.sin(R)*1,Math.cos(A)*W]},"#c9f04d"),.55);for(let M=0;M<8;M++){let b=M/8*2*xt;n.tube([0,1,2,3,4,5].map(A=>{let R=A/5*xt/2,W=Math.cos(R)*.85*(1+.05*Math.sin(R*2));return[Math.sin(b)*W,.87+Math.sin(R)*1.03,Math.cos(b)*W]}),.032,D.white,{seg:5,n:6,cap:[0,0]})}n.turn([[.13,0],[.07,.08],[.1,.16],[.03,.26],[.015,.5],[0,.52]],D.yellow,0,1.87,0,{seg:8}),l(0,1.3,0,3,.8,3.4)}),T(0,.14+4*_+2.3,0,1.05,D.blue,.62);for(let M=0;M<4;M++){let A=y[M]+.3,R=.14+(M+1)*_+.1,W=M?.14+M*_+.2:.05;n.as(de.fall,()=>n.grid(4,8,(lt,gt)=>{let ft=(lt-.5)*.34,It=A+.02+.1*Math.sqrt(gt);return[Math.sin(-.72)*It+Math.cos(-.72)*ft,R+(W-R)*gt*gt*.9+(W-R)*gt*.1,Math.cos(-.72)*It-Math.sin(-.72)*ft]},"#bff0ff",{wrap:!1,flip:!0}))}n.in([0,.14,2.2],()=>{let M=Ms(1,1.15,0,0,12);n.plate(di(M,.17).map(([b,A])=>[b,A<=.001?-.14:A]),[M],.44,D.blue,0,0,.12,{b:.04}),f(de.win,()=>n.plate(M,null,0,"#ffd9a0",0,0,0,{b:0}));for(let b of[-1,1])n.box(.38,.9,.05,"#3d55ff",b*.62,.46,.42,{r:.02,ry:-b*1.15});n.box(1.7,.1,.6,D.white,0,-.04,.5,{r:.04});for(let b of[-1,1])N(b*.86,0,.6,.95,D.yellow);l(0,1,.7,2.1,1.1,1.5)}),c(.75,3,.2,{do:"wave",coat:1}),c(-.9,2.95,.3,{})}),yield,z("syllabus",()=>{E(0,0,4,4),n.drum(1.66,.14,D.cream,0,0,0,{seg:32}),n.drum(1.5,.12,D.white,0,.13,0,{seg:32}),n.turn([[1.12,.2],[1.12,1.75]],D.coral,0,0,0,{seg:28});for(let y=0;y<10;y++){let _=(y+.5)/10*2*xt,M=y/10*2*xt;n.turn([[.13,0],[.13,.07],[.085,.12],[.08,1.2],[.14,1.3],[.14,1.38]],D.white,Math.sin(_)*1.33,.25,Math.cos(_)*1.33,{seg:8}),n.in([Math.sin(M)*1.11,.3,Math.cos(M)*1.11,M],()=>y?p(0,.1,0,.42,.92,"#ffd9b0",{glass:gr(["#ffe3a0",D.glass]),d:.08}):u(0,0,.02,.5,1.08,D.blue,"#ffd9b0"))}n.turn([[1.1,1.6],[1.5,1.6],[1.56,1.67],[1.56,1.83],[1.5,1.9],[1.2,1.92],[0,1.96]],D.white,0,0,0,{seg:36}),n.turn([[1.565,1.71],[1.58,1.73],[1.58,1.78],[1.565,1.8]],D.coral,0,0,0,{seg:36}),n.turn([[.62,0],[.5,.12],[.4,.2]],D.coral,0,1.93,0,{seg:20}),n.in([0,2.42,.02,0,-0],()=>n.in([0,0,0,0,.62],()=>{for(let y of[-1,1]){n.in([y*.76,.03,0,0,0,y*.1],()=>n.box(1.52,.1,1.62,D.blue,0,-.02,0,{r:.045})),((M,b,A)=>n.grid(10,1,(R,W)=>[y*R*1.4*b,M+.23*Math.sin(Math.min(1,R*1.75)*xt*.62)*(1-.42*R)+.05*R,(W-.5)*1.44],A,{wrap:!1,flip:y>0}))(.05,1,"#fffdf6");for(let M of[-1,1])n.grid(10,1,(b,A)=>[y*b*1.4,(0+.12*b)*(1-A)+A*(.05+.23*Math.sin(Math.min(1,b*1.75)*xt*.62)*(1-.42*b)+.05*b),M*.72],"#ffe6bd",{wrap:!1,flip:y*M<0});n.box(.03,.13,1.44,"#ffe6bd",y*1.4,.13,0,{r:0});for(let M=0;M<5;M++)y>0&&M<2||n.grid(6,1,(b,A)=>{let R=.18+b*(.62-M%3*.1);return[y*R*1.4,.062+.23*Math.sin(Math.min(1,R*1.75)*xt*.62)*(1-.42*R)+.05*R,-.5+M*.235+A*.075]},M===0?D.coral:"#a9b4dd",{wrap:!1,flip:y>0});y>0&&n.in([.62,.29,-.38,0,-xt/2+0,-.06],()=>n.plate(_n(.23,0,0,16),null,.03,D.yellow,0,0,0))}n.tube([[0,.1,.72],[.02,.02,.95],[-.02,-.2,1.02]],[[.06,.015],[.06,.015],[.06,.015]],D.red,{seg:5,n:5})})),l(0,2.6,1.4,1.8,.7,0),c(.9,1.95,.2,{book:1}),c(-1.5,1.4,.6,{})}),t.part("page",[we.syllabus.at[0],Xe+2.42,we.syllabus.at[2]+.02],()=>t.g.in([0,0,0,0,.62],()=>{for(let y of[0,1])t.g.grid(8,1,(_,M)=>[_*1.34,.09+.16*Math.sin(_*xt)*.6,(M-.5)*1.4],y?"#fffdf6":"#f4ecd8",{wrap:!1,flip:!!y})}),we.syllabus.ry),yield,z("certificate",()=>{let y="#f2694a",_="#fff0d2",M="#1b8fa8";E(0,-.1,4.7,3),n.box(3.8,.14,2,_,0,.05,0,{r:.05});for(let b of[-1,1])n.in([b*1.24,.1,-.1],()=>{n.box(1.42,1.62,1.5,y,0,.81,0,{r:.06});for(let A=0;A<2;A++){let R=(A-.5)*.64;n.plate(Qh(.62,1.04,0,-.1),[Ms(.42,.76,0,.02,8)],.2,_,R,0,.83,{b:.02}),p(R,.03,.755,.36,.66,_,{d:.02,bar:0,glass:"#ffd9a0"}),p(R,1.06,.75,.3,.4,_)}n.box(1.52,.09,1.6,_,0,.98,0,{r:.03}),n.box(1.56,.1,1.64,_,0,1.62,0,{r:.035}),n.in([0,1.66,0],()=>{n.plate([[-.84,0],[.84,0],[0,.62]],null,1.44,M,0,0,0,{ry:xt/2,b:0,back:!0});for(let A of[-1,1])n.in([0,.31,A*.42,A>0?0:xt,.636],()=>{for(let R=0;R<6;R++)n.box(.255,.07,1.1,R%2?M:$h(M,"#fff",.14),(R-2.5)*.26,.02,0,{r:.03})});n.tube([[-.82,.64,0],[.82,.64,0]],.06,_,{seg:6,n:1})}),p(b*0,.4,-.76,.01,.01,_,{bar:0})});n.box(1.16,3.1,1.3,y,0,1.6,.12,{r:.07});for(let b of[-1,1])n.box(.14,3.1,.14,_,b*.54,1.6,.75,{r:.04});n.box(1.3,.12,1.44,_,0,2.02,.12,{r:.04}),u(0,.1,.78,.56,1.2,M,_),p(0,1.45,.77,.4,.42,_),n.in([0,2.58,.8],()=>{n.plate(_n(.47,0,0,28),null,.12,_,0,0,0,{b:.03}),f(de.win,()=>n.plate(_n(.39,0,0,26),null,.02,"#fffaf0",0,0,.07,{b:0}),.8);for(let b=0;b<12;b++)n.in([0,0,.085,0,0,b*xt/6],()=>n.box(.028,b%3?.05:.09,.012,D.navy,0,.33,0,{r:0}))});for(let b of[-1,1])n.in([b*.585,2.58,.12,b*xt/2],()=>{n.plate(_n(.4,0,0,22),null,.08,_,0,0,0,{b:.02}),f(de.win,()=>n.plate(_n(.32,0,0,20),null,.02,"#fffaf0",0,0,.05,{b:0}),.8),n.box(.03,.24,.01,D.navy,0,.1,.07,{r:0}),n.box(.03,.17,.01,D.navy,.06,-.03,.07,{r:0,rz:1.2})});n.box(1.36,.13,1.5,_,0,3.18,.12,{r:.04}),n.in([0,3.23,.12,xt/4],()=>n.turn([[.98,0],[.62,.42],[.2,1.02],[0,1.2]],M,0,0,0,{seg:4})),T(0,4.32,.12,.9,D.yellow,.5),l(0,.9,1.2,1.9,.9,1.1);for(let b of[-1,1])N(b*.7,.12,1.2,.9,D.blue);c(.95,1.55,-.2,{paper:1,do:"cheer"}),c(-1.2,1.6,.3,{do:"wave"})});for(let[y,_,M]of[["hour",.2,.045],["minute",.31,.032]])t.part(y,null,()=>{t.g.box(M,_,.02,D.navy,0,_/2-.03,0,{r:0}),t.g.ball(0,0,.01,.035,D.coral,8,5)});yield,z("doctors",()=>{let y="#4db4ff";E(0,-.1,3.2,2.9),[[2.3,1.9,0,0],[1.86,1.6,.98,-.12],[1.3,1.25,1.92,-.26]].forEach(([b,A,R,W],lt)=>{n.box(b,.98,A,lt===1?D.white:y,0,R+.49,W-.05,{r:.13}),n.box(b+.1,.09,A+.1,lt===2?"#2f7fe0":lt===1?y:D.white,0,R+.98,W-.05,{r:.04});let gt=W-.05+A/2;if(lt<2){for(let ft of lt?[-1,1]:[-1,1])p(ft*b*.31,R+.27,gt-.005,.48,.48,lt?"#ffc531":D.white,{kind:"circle",glass:"#ffe3a8",bar:0,d:.12,on:1});lt&&p(0,R+.27,gt-.005,.48,.48,"#ffc531",{kind:"circle",glass:"#ffe3a8",bar:0,d:.12,on:1})}else p(0,R+.22,gt-.005,.6,.6,D.white,{kind:"circle",glass:"#ffe3a8",bar:0,d:.12,on:1});for(let ft of[-1,1])n.in([ft*(b/2-.005),R+.3,W-.05,ft*xt/2],()=>p(0,0,0,.42,.42,D.white,{kind:"circle",bar:0,on:1}))}),u(0,.02,.9,.52,.84,D.navy);for(let[b,A,R]of[[-.98,1.03,.68],[.98,1.03,.68],[-.76,2,.45],[.78,2,.45]])g(b,A,R,.17);for(let b of[-1,1])h(b*1.32,0,1.12,.72);let M=D.navy;n.tube([[-.42,3.3,-.02],[-.6,2.98,.42],[-.82,2.2,.76],[-.62,1.62,1.02],[0,1.38,1.1],[.62,1.62,1.02],[.82,2.2,.76],[.6,2.98,.42],[.42,3.3,-.02]],.075,M,{seg:8,n:44});for(let b of[-1,1])n.tube([[b*.42,3.3,-.02],[b*.34,3.52,-.2],[b*.2,3.46,-.32]],.05,D.steel,{seg:7,n:8}),n.ball(b*.18,3.44,-.34,.085,M,8,6);l(0,.7,1.4,1.7,.9,0),c(-.72,1.5,.1,{coat:1,do:"wave",old:1}),c(.75,1.45,-.3,{coat:1})});{let y=we.doctors.at;t.part("chest",[y[0],y[1]+1.38,y[2]+0],()=>{let _=t.g;_.in([0,0,1.1],()=>{_.tube([[0,0,0],[0,-.3,.05],[0,-.52,.05]],.07,D.navy,{seg:8,n:6}),_.in([0,-.72,.05,0,xt/2],()=>{_.drum(.27,.12,D.steel,0,-.03,0,{seg:22,b:.03}),_.drum(.2,.03,D.white,0,.085,0,{seg:20,b:.01})})})},we.doctors.ry)}yield,z("parents",()=>{E(0,0,4,3.8,.03,.3),n.drum(1.72,.07,"#ffd9a8",0,0,0,{seg:36,b:.03}),n.as(de.pave,()=>n.turn([[1.6,.072],[0,.0721]],"#ffe9c8",0,0,0,{seg:32}));let y=(_,M)=>{let b=[];for(let R=0;R<=14;R++){let W=_+(M-_)*R/14;b.push([Math.sin(W)*1.62,.2,Math.cos(W)*1.62])}n.tube(b,[[.1,.2],[.1,.2]],D.white,{seg:8,n:14,rt:[0,1,0]});for(let R=0;R<=14;R+=2)g(b[R][0],.34,b[R][2],.17)};y(1.05,xt*1.02),y(xt*1.02,2*xt-1.05);for(let _ of[-1,1])n.in([Math.sin(_*1.02)*1.62,0,Math.cos(_*1.02)*1.62],()=>{n.box(.3,.72,.3,D.white,0,.36,0,{r:.06}),f(de.lamp,()=>n.ball(0,.84,0,.13,"#fff3d2",8,6)),l(0,.84,0,1.6,1,1.5)});n.tube([[0,0,-.1],[.06,.6,-.08],[-.04,1.2,-.1],[0,1.7,-.1]],[.3,.2,.18,.14],D.dark,{seg:9,n:8});for(let[_,M,b]of[[.8,1.95,.1],[-.75,1.9,0],[.1,1.9,.7],[0,2,-.7]])n.tube([[0,1.1,-.1],[_*.5,1.45,M*0+b*.5-.1],[_,M,b]],[.12,.08,.06],D.dark,{seg:6,n:4});n.as(de.leaf,()=>{for(let[_,M,b,A,R]of[[0,2.5,-.1,.82,D.green],[.85,2.15,.1,.6,D.leaf2],[-.85,2.12,.02,.62,D.leaf3],[.15,2.1,.72,.56,D.leaf2],[-.05,2.15,-.85,.6,D.leaf3],[.5,2.75,-.3,.5,D.leaf2],[-.5,2.72,.15,.5,D.green],[.05,2.98,.05,.46,D.leaf2]])n.ball(_,M,b,[A,A*.8,A],R,14,9,(W,lt)=>1+.045*Math.sin(W*7+_*9)*Math.cos(lt*5));for(let _=0;_<22;_++){let M=_*2.4,b=1.9+_%5*.24,A=1.12-(b-2)*.45;n.ball(Math.sin(M)*A,b,Math.cos(M)*A-.05,.07,_%2?D.yellow:"#fff",6,4)}}),n.turn([[.62,0],[.62,.24],[.66,.24],[.66,.31],[.42,.31]],D.orange,0,.06,-.1,{seg:20}),C(-.98,.62,.75),C(.98,.66,-.75,.75,D.teal),c(-.95,.72,.7,{sit:1,old:1,saree:1},.07),c(-.55,1,.4,{kid:1,do:"wave"},.07),c(1.02,.78,-.7,{sit:1},.07)});{let y=we.parents.at;t.part("swing",[y[0]+.86,y[1]+1.95,y[2]+.12],()=>{for(let _ of[-1,1])t.g.tube([[_*.16,0,0],[_*.16,-1.45,0]],.014,"#fff",{seg:4,n:1});t.g.box(.42,.05,.2,D.red,0,-1.46,0,{r:.015})},we.parents.ry)}yield,z("fees",()=>{let y=D.pink;E(0,-.05,3.1,2.8),n.box(2.05,1.5,1.6,y,0,.78,-.1,{r:.12}),n.box(2.2,.12,1.76,D.white,0,.06,-.1,{r:.04}),n.box(2.2,.13,1.76,"#ff5f90",0,1.56,-.1,{r:.05}),n.plate(dn(1.5,1.02,.1,0,.42),[dn(1.22,.72,.07,0,.58)],.16,D.white,0,0,.74,{b:.03}),f(de.win,()=>n.plate(dn(1.22,.72,.07,0,.58),null,0,"#ffdf9a",0,0,.71,{b:0}));for(let _=0;_<3;_++)n.box(.035,.72,.04,D.yellow,(_-1)*.36,.94,.77,{r:0});n.box(1.66,.1,.44,D.blue,0,.5,.92,{r:.04});for(let _=0;_<4;_++)n.box(.18,.02,.1,[D.yellow,D.white,D.mint,D.coral][_],-.48+_*.3,.565,.95,{r:0,ry:.2*_});d(0,1.5,.72,2.1,.72,D.yellow);for(let _ of[-1,1])n.in([_*1.02,.55,-.1,_*xt/2],()=>p(0,0,0,.5,.62,D.white)),N(_*1.25,0,.75,1,D.blue);for(let _ of[-.95,-.3,.4])n.turn([[.1,0],[.1,.04],[.03,.07],[.03,.46],[.06,.5],[0,.55]],D.yellow,_,0,1.45,{seg:8});n.tube([[-.95,.45,1.45],[-.62,.3,1.45],[-.3,.45,1.45],[.05,.3,1.45],[.4,.45,1.45]],.025,D.red,{seg:6,n:16}),n.turn([[.5,0],[.38,.14],[.24,.2],[.24,.3]],D.white,0,1.62,-.1,{seg:16}),l(0,1,1.1,1.9,1.1,1.3),c(-.62,1.75,xt,{}),c(.05,1.8,xt,{saree:1}),c(.95,1.5,-.4,{paper:1,do:"cheer"})});{let y=we.fees.at;t.part("ticket",[y[0],y[1]+1.9,y[2]-.1],()=>{let _=t.g,M=[],b=.17,A=[[-1.05,0],[1.05,0]];for(let W=0;W<=8;W++){let lt=-xt/2-W/8*xt;M.push([1.05+Math.cos(lt)*b*1,.52+Math.sin(lt)*b])}let R=[[-1.05,0],[1.05,0],...M,[1.05,1.04],[-1.05,1.04],...M.map(([W,lt])=>[-W,1.04-lt])];_.in([0,0,0,0,0,.1],()=>{_.plate(R,null,.2,D.yellow,0,0,0,{b:.04,back:!0,side:"#f09a1c"});for(let W of[-1,1]){_.plate(dn(1.1,.7,.08,-.16,.17),[dn(.98,.58,.06,-.16,.23)],.03,"#f08a1c",0,0,W*.105,{b:0,ry:W>0?0:xt});for(let lt=0;lt<5;lt++)_.box(.035,.1,.03,"#f08a1c",.62*W,.14+lt*.19,W*.108,{r:0});_.in([-.16*W,.52,W*.11,W>0?0:xt],()=>{let lt=[];for(let gt=0;gt<10;gt++){let ft=xt/2+gt*xt/5,It=gt%2?.1:.23;lt.push([Math.cos(ft)*It,Math.sin(ft)*It])}_.plate(lt,null,.04,D.coral,0,0,.01,{b:0})})}})},we.fees.ry)}yield,z("questions",()=>{E(0,0,2.6,2.6),n.drum(1.02,.12,D.white,0,0,0,{seg:28}),n.turn([[.8,.1],[.8,.62],[.88,.62],[.9,.72],[.86,.76],[.5,.76]],D.yellow,0,0,0,{seg:28}),f(de.win,()=>n.turn([[.62,.74],[.62,1.42]],"#ffe6ae",0,0,0,{seg:20}));for(let _=0;_<8;_++){let M=(_+.5)/8*2*xt;n.tube([[Math.sin(M)*.78,.72,Math.cos(M)*.78],[Math.sin(M)*.78,1.45,Math.cos(M)*.78]],.045,D.white,{seg:6,n:1,cap:[0,0]}),n.in([Math.sin(M+xt/8)*.8,.18,Math.cos(M+xt/8)*.8,M+xt/8],()=>n.plate(dn(.4,.32,.05),null,.05,_%2?D.coral:D.blue,0,0,0,{b:.015}))}let y=16;for(let _=0;_<y;_++)n.turn([[1.16,0],[1.18,.05],[1,.2],[.42,.46],[.3,.5]],_%2?D.white:D.blue,0,1.42,0,{seg:2,a0:_/y*2*xt,a1:(_+1)/y*2*xt});for(let _=0;_<y;_++){let M=(_+.5)/y*2*xt;n.ball(Math.sin(M)*1.13,1.41,Math.cos(M)*1.13,[.2,.09,.09].map(b=>b*.95),_%2?D.white:D.blue,6,4)}n.drum(.34,.12,D.yellow,0,1.88,0,{seg:18}),l(0,1.1,1.1,1.9,1.1,1.1),c(-.55,1.35,xt-.4,{}),c(1.15,1,-.5,{do:"wave"})});{let y=we.questions.at;t.part("mark",[y[0],y[1]+2,y[2]],()=>{let _=t.g;_.tube([[-.36,.92,0],[-.3,1.18,0],[0,1.3,0],[.33,1.14,0],[.32,.82,0],[.08,.62,0],[0,.38,0]],.155,D.coral,{seg:10,n:30}),_.ball(0,.08,0,.18,D.coral,12,8)})}yield,z("free",()=>{E(0,0,3.3,2.5),n.box(2.3,.1,1.7,D.cream,0,.03,0,{r:.04});for(let[_,M]of[[-1.02,-.6],[1.02,-.6],[-1.02,.62],[1.02,.62]])n.tube([[_,.05,M],[_,1.62,M]],.06,D.white,{seg:7,n:1});n.box(2.1,.56,.56,D.teal,0,.34,.42,{r:.06}),n.box(2.24,.09,.7,D.white,0,.66,.42,{r:.035});for(let _=0;_<6;_++)n.box(.2,.32,.03,_%2?D.yellow:D.white,-.85+_*.34,.34,.71,{r:.012});n.box(2.1,1.5,.09,"#ffe0b8",0,.8,-.66,{r:.03});let y=14;for(let _=0;_<y;_++){let M=-1.22+_*2.44/y;n.in([M+1.22/y,1.62,0],()=>{let b=_%2?D.white:D.red;for(let A of[-1,1])n.box(2.44/y,.06,.96,b,0,.24,A*.42,{r:0,rx:A*.53});n.box(2.44/y,.16,.06,b,0,-.07,.86,{r:0}),n.box(2.44/y,.16,.06,b,0,-.07,-.86,{r:0})})}n.tube([[-1.24,2.1,0],[1.24,2.1,0]],.05,D.yellow,{seg:6,n:1});for(let _ of[-1,1])n.plate([[-.84,0],[.84,0],[0,.48]],null,.04,D.red,_*1.22,1.62,0,{ry:xt/2,b:0,back:!0});n.in([-.76,.86,.42,.5],()=>{n.box(.32,.32,.32,D.white,0,0,0,{r:.06});for(let[_,M]of[[-.08,-.08],[.08,.08],[0,0]])n.ball(_,M,.16,[.03,.03,.01],D.blue,6,4);for(let[_,M]of[[-.08,.08],[.08,-.08]])n.ball(_,.16,M,[.03,.01,.03],D.coral,6,4)});for(let _=0;_<3;_++)n.ball(-.34+_*.2,.79,.5-_%2*.14,.095,[D.coral,D.yellow,D.blue][_],9,6);n.in([.48,.71,.42],()=>{n.drum(.2,.04,D.plum,0,0,0,{seg:14}),n.tube([[0,.04,0],[0,.42,0]],.03,D.plum,{seg:6,n:1}),[[.16,D.coral],[.13,D.yellow],[.1,D.mint]].forEach(([_,M],b)=>n.tube(Array.from({length:9},(A,R)=>[Math.cos(R*xt/4)*_,.09+b*.09,Math.sin(R*xt/4)*_]),.042,M,{seg:6,n:14,cap:[0,0]}))});for(let _=0;_<3;_++)for(let M=0;M<3;M++)n.box(.13,.13,.13,[D.blue,D.lime,D.orange,D.pink][(_*2+M)%4],.86+(M-1)*.14,.78+_*.135,.4,{r:.02});l(0,1.4,.5,2,1.1,1.2),c(-.2,-.15,0,{},.05),c(.5,1.35,xt+.2,{kid:1}),c(-.7,1.4,xt-.3,{})});{let y=we.free.at,_=[y[0]+1.5,y[1]+1.1,y[2]+.35];n.part=r.findIndex(M=>M[4]==="free"),n.in([_[0],y[1],_[2]-.1,-.3],()=>{for(let M of[-1,1])n.tube([[M*.42,0,0],[0,1.1,-.03]],.05,D.white,{seg:6,n:1})}),n.part=0,t.part("wheel",_,()=>{let M=t.g;for(let b=0;b<8;b++){let A=[[0,0]];for(let R=0;R<=4;R++){let W=(b+R/4)/8*2*xt;A.push([Math.cos(W)*.66,Math.sin(W)*.66])}M.plate(A,null,.08,[D.red,D.yellow,D.blue,D.white,D.teal,D.orange,D.plum,D.pink][b],0,0,0,{b:0,back:!0})}M.tube(Array.from({length:17},(b,A)=>[Math.cos(A*xt/8)*.68,Math.sin(A*xt/8)*.68,0]),.055,D.white,{seg:6,n:32,cap:[0,0]});for(let b=0;b<8;b++)M.ball(Math.cos(b*xt/4)*.68,Math.sin(b*xt/4)*.68,.06,.05,D.yellow,6,4);M.ball(0,0,.05,.12,D.white,10,6)},-.3)}yield,z("contact",()=>{E(0,0,1.9,1.9);let y=D.blue;n.box(1.12,.14,1.12,D.white,0,.05,0,{r:.04});for(let[_,M]of[[-1,-1],[1,-1],[1,1],[-1,1]])n.box(.14,1.52,.14,y,_*.41,.85,M*.41,{r:.04});for(let _=0;_<4;_++)n.in([0,0,0,_*xt/2],()=>{n.box(.78,.4,.07,y,0,.32,.42,{r:.02}),f(de.win,()=>n.box(.7,.98,.02,"#bfe8ff",0,1.02,.41,{r:0}),.9),n.box(.035,.98,.05,y,0,1.02,.425,{r:0});for(let M of[.86,1.18])n.box(.72,.035,.05,y,0,M,.425,{r:0});n.box(.84,.2,.08,D.white,0,1.62,.43,{r:.025})});n.box(1.12,.14,1.12,y,0,1.8,0,{r:.06}),n.turn([[.5,0],[.42,.12],[.2,.18],[.14,.28]],y,0,1.85,0,{seg:18}),l(0,1,.9,1.8,1,1.1),c(.95,.65,-.5,{phone:1}),C(-1.05,.35,.3,.7,D.yellow)});{let y=we.contact.at;t.part("handset",[y[0],y[1]+2.14,y[2]],()=>{let _=t.g;_.tube([[-.52,.2,0],[-.34,.46,0],[0,.54,0],[.34,.46,0],[.52,.2,0]],[.11,.12,.125,.12,.11],D.coral,{seg:9,n:18});for(let M of[-1,1])_.in([M*.54,.13,0,0,0,M*.35],()=>{_.drum(.2,.2,D.coral,0,-.12,0,{seg:16,b:.05}),_.drum(.15,.03,"#ffd2c4",0,-.145,0,{seg:14,b:0})})},we.contact.ry)}yield,z("week",()=>{E(-.1,0,3,1.4),n.box(2.5,.08,1,D.cream,0,.02,-.1,{r:.03});for(let y of[-1,1])n.tube([[y*1.05,.05,-.42],[y*1.05,1.18,-.42],[y*1.05,1.32,-.2]],.05,D.navy,{seg:7,n:6});n.box(2.44,.1,1.02,D.teal,0,1.36,-.06,{r:.045}),n.box(2.1,.72,.06,"#c5ebff",0,.68,-.44,{r:.03}),C(-.35,-.18,0,1.1,D.coral),n.box(2,.52,.1,D.white,0,1.68,-.1,{r:.04});for(let y=0;y<7;y++){let _=y<5?.2:.32;(y<5?M=>M():M=>f(de.lamp,M,.5))(()=>n.box(.2,_,.06,y<5?D.blue:D.lime,-.78+y*.26,1.56+_/2,-.03,{r:.02}))}for(let y of[-1,1])n.box(.07,.3,.07,D.navy,y*.7,1.46,-.1,{r:0});h(1.45,0,.1,.85),l(0,1.2,.3,1.8,.9,0),c(-.55,0,0,{sit:1}),c(.55,.18,.2,{}),c(.95,.05,-.2,{saree:1})}),yield,z("online",()=>{let y=D.plum;E(0,0,3,2.6),n.box(2,1.25,1.5,y,0,.66,-.1,{r:.1}),n.box(2.14,.12,1.64,D.white,0,.05,-.1,{r:.04}),n.in([0,1.24,-.1],()=>{n.plate([[-.95,0],[.95,0],[0,.92]],null,1.5,y,0,0,0,{b:.03,back:!0});for(let _ of[-1,1])n.in([_*.52,.52,0,0,0,-_*.77],()=>{for(let M=0;M<6;M++)n.box(1.5,.09,.31,M%2?D.orange:"#ff8a2e",0,.03,(M-2.5)*.31,{r:.035})});n.tube([[0,1.02,-.92],[0,1.02,.92]],.075,D.white,{seg:7,n:1})}),n.box(.26,.66,.26,D.white,.52,2,-.5,{r:.04}),n.plate(dn(1.42,.92,.1,0,.24),[dn(1.2,.7,.07,0,.35)],.16,D.white,0,0,.68,{b:.03}),f(de.win,()=>n.plate(dn(1.2,.7,.07,0,.35),null,0,"#ffcf8a",0,0,.655,{b:0})),n.box(1.56,.08,.3,D.white,0,.24,.84,{r:.03}),n.in([0,.29,.83],()=>{n.box(.86,.04,.3,D.steel,0,0,.06,{r:.015}),n.in([0,.02,-.06,0,-.2],()=>{n.box(.88,.56,.045,D.navy,0,.29,0,{r:.02}),n.as(de.screen,()=>n.plate(dn(.8,.48,.03,0,.05),null,0,"#4d6bff",0,0,.026,{b:0}),1),[["#ffd9bd","#e3a878",D.dark],["#dfe4ff","#a9693f",D.ink],["#fff0b8","#f0be90",D.dark],["#c9f2de","#8a5636",D.ink]].forEach(([_,M,b],A)=>n.as(de.screen,()=>{let R=A%2?.19:-.19,W=A>1?.09:.31;n.plate(dn(.33,.19,.02,R,W),null,0,_,0,0,.03,{b:0}),n.plate(_n(.062,R,W+.1,10),null,0,b,0,0,.032,{b:0}),n.plate(_n(.05,R,W+.085,10),null,0,M,0,0,.034,{b:0})},1))})}),p(0,1.42,.66,.36,.36,D.white,{kind:"circle",on:1});for(let _ of[-1,1])n.in([_*1,.4,-.1,_*xt/2],()=>p(0,0,0,.46,.56,D.white));w(1.22,0,-.72,.85,1),g(1.15,0,.5,.24),g(-1.1,0,.55,.2),l(0,.6,1.2,2,1.2,1.3),c(.85,1.15,-.6,{do:"wave"})});{let y=we.online.at;for(let _=0;_<3;_++)t.part("wifi"+_,[y[0]-.14,y[1]+2.32,y[2]+.1],()=>{let M=t.g;if(!_)M.ball(0,0,0,.1,D.lime,10,7);else{let b=.24*_+.06;M.tube(Array.from({length:7},(A,R)=>{let W=xt/2+(R/6-.5)*1.55;return[Math.cos(W)*b,Math.sin(W)*b,0]}),.065,D.lime,{seg:7,n:14})}})}yield;let q=(y,_,M,b,A,R,W,lt,gt,ft)=>o(y,_,M,.62,()=>n.in([y,_,M,b],()=>{E(0,0,A+.9,R+.9),n.box(A,W,R,lt,0,W/2,0,{r:.08});let It=Math.max(1,Math.round(W/.85));for(let J=0;J<It;J++)for(let it of A>1.1?[-1,1]:[0]){if(!J&&it<=0){u(it*A*.24,.01,R/2,.32,.6,gt);continue}p(it*A*.24,J*.85+.24,R/2-.005,.3,.42,D.white)}for(let J of[-1,1])for(let it=0;it<It;it++)n.in([J*(A/2-.005),it*.85+.24,0,J*xt/2],()=>p(0,0,0,.28,.4,D.white));for(let J=0;J<It;J++)n.in([0,J*.85+.24,-R/2+.005,xt],()=>p(0,0,0,.3,.4,D.white));ft===0?n.in([0,W,0],()=>{n.plate([[-A/2-.12,0],[A/2+.12,0],[0,A*.52]],null,R+.2,gt,0,0,0,{b:.04,back:!0})}):ft===1?(n.box(A+.14,.12,R+.14,D.white,0,W+.02,0,{r:.045}),n.box(.4,.34,.4,gt,A*.2,W+.24,-R*.15,{r:.05}),n.drum(.16,.24,D.navy,A*.2,W+.42,-R*.15,{seg:10}),g(-A*.25,W+.08,R*.2,.15),g(-A*.05,W+.08,R*.25,.12)):ft===2?(n.box(A+.12,.1,R+.12,D.white,0,W+.02,0,{r:.04}),n.grid(16,6,(J,it)=>{let Tt=J*2*xt,Bt=it*xt/2,Et=Math.min(A,R)*.44;return[Math.sin(Tt)*Math.cos(Bt)*Et,W+.06+Math.sin(Bt)*Et*1.05,Math.cos(Tt)*Math.cos(Bt)*Et]},gt),n.ball(0,W+.1+Math.min(A,R)*.48,0,.06,D.yellow,6,4)):n.turn([[Math.hypot(A,R)*.62,0],[.1,W*.42],[0,W*.44]],gt,0,W-.02,0,{seg:4})}));for(let y of[[-3,Xe,-5.55,.1,1,.95,2.5,"#ffd9b8","#e0785a",1],[-1.6,Wt+.02,-6.35,.05,1.1,.8,2.6,"#cfe3ff","#5d8ae0",0],[.2,Wt+.02,-6.5,0,1.05,.8,3,"#ffe9a8","#e89a3c",2],[1.9,Wt+.02,-6.3,-.05,1,.85,2.4,"#ffcbd6","#d96a8c",0],[2.55,Xe,-5.3,-.1,.95,.9,2.9,"#c9efdd","#3fae92",2],[-6.75,Wt,-2.15,.35,.8,.8,1.5,"#fff0cf","#e88a4a",0],[6.55,Wt,-1.95,-.35,.8,.85,1.7,"#dcd3ff","#8a6fe0",2],[-3.05,Wt,3.5,.05,.8,.75,1.45,"#cdeefc","#3f9fd0",0],[-6.75,Wt,3.5,.3,.75,.75,1.25,"#ffe0c4","#e0684a",2],[6.75,Wt,3.6,-.3,.8,.8,1.6,"#d6f3c8","#4fae5f",0],[.35,Wt,3.75,0,0,0,0,"#fff","#fff",9]])y[9]!==9&&q(...y);yield;for(let[y,_,M,b,A]of[[-3.05,Xe,-4.35,.95,0],[-2.9,Wt,-.95,1,1],[2.35,Wt,-.95,1.05,2],[2.75,Xe,-2.55,.8,0],[-6.35,Xe-.68,-4.6,1,2],[6.45,Wt,-3.5,1.05,0],[3.1,Wt,-6.6,1,1],[-4.2,Wt,-6.35,1.1,0],[5.2,Wt,-6,.95,2],[-6.75,Wt,.5,.85,0],[6.7,Wt,.45,.95,1],[-6.45,Wt,4.9,.85,1],[.1,Wt,3.35,.7,0],[3.55,Wt,6.45,.9,0],[-.6,Wt,6.95,.75,2],[1.35,Wt,6.85,.7,1],[.4,Wt,6.75,.55,0],[6.05,Wt,5.2,.8,2],[3.2,Wt,4.4,.7,1]])w(y,_,M,b,A);for(let[y,_,M]of[[-8.5,-1.8,1],[8.55,-2.2,1.05],[-8.35,4,.95],[-6.2,6.65,1.05],[8.35,4,1],[-5.2,-7.3,1],[4.9,-7.6,.95],[-3.9,7.95,.8],[2.6,8.45,.95]])m(y,.24,_,M);for(let y=0;y<44;y++){let _=On()*2*xt,M=On()<.6?.93:.985,b=Math.sin(_)*To*M*(M<.95?.94:1.09),A=pi+Math.cos(_)*_r*(M<.95?.87:1.085);if(Math.abs(A-mi(b))<1.4)continue;let R=Wt-.01;if(On()<.55)g(b,R,A,Ss(.12,.2));else for(let W=0;W<3;W++)n.as(de.leaf,()=>n.ball(b+Ss(-.16,.16),R+.07,A+Ss(-.16,.16),.07,gr([D.pink,D.yellow,D.white,D.coral]),6,4))}for(let[y,_]of[[-2.35,2.85],[-.7,2.85],[2.3,2.75],[4,2.75],[-2.3,.6],[-.75,.7],[2.3,.75],[3.95,.6],[-.35,5.2],[2.35,6.35]])h(y,Wt,_,.82);for(let y=0;y<14;y++){let _=Bn((y+.5)/14),M=1.092;Math.abs(_[2]-mi(_[0]))<1.2||h(_[0]*M,Wt-.02,pi+(_[2]-pi)*M,.8)}for(let[y,_,M]of[[-9.9,5.6,.5],[-10.4,5.1,.3],[9.7,-4.7,.45],[2.9,10.2,.4],[3.4,10.5,.26]])n.ball(y,-.08,_,[M,M*.62,M*.8],"#b9a9d6",8,5);n.in([-9.6,-.1,6.1],()=>{n.drum(.52,.3,"#b9a9d6",0,0,0,{seg:12});for(let y=0;y<4;y++)n.turn([[.3-y*.035,0],[.265-y*.035,.36]],y%2?D.white:D.red,0,.28+y*.36,0,{seg:14});n.drum(.26,.07,D.navy,0,1.72,0,{seg:14}),f(de.lamp,()=>n.drum(.14,.24,"#fff0b0",0,1.78,0,{seg:10})),n.turn([[.22,0],[.05,.2],[0,.24]],D.red,0,2.02,0,{seg:12}),l(0,1.9,0,2.2,1,1.6)});let Z=(y,_,M=12,b=.35)=>o((y[0]+_[0])/2,Wt,(y[2]+_[2])/2,.7,()=>{let A=R=>[y[0]+(_[0]-y[0])*R,y[1]+(_[1]-y[1])*R-b*4*R*(1-R),y[2]+(_[2]-y[2])*R];n.tube([0,.25,.5,.75,1].map(A),.012,D.navy,{seg:4,n:10,cap:[0,0]});for(let R=0;R<M;R++){let W=A((R+.5)/M);f(de.lamp,()=>n.ball(W[0],W[1]-.05,W[2],.055,[D.yellow,"#fff3d2",D.coral,D.mint][R%4],6,4))}});Z([-3.68,Wt+1.55,4.9],[-2.6,Wt+1.45,4.7],7),Z([-.5,Wt+1.45,4.6],[.45,Wt+1.6,4.8],7),Z([-2.35,Wt+.95,2.85],[-.7,Wt+.95,2.85],9,.18),Z([2.3,Wt+.95,2.75],[4,Wt+.95,2.75],9,.18),Z([-2.3,Wt+.95,.6],[-.75,Wt+.95,.7],9,.18),Z([2.3,Wt+.95,.75],[3.95,Wt+.95,.6],9,.18),yield;let k=(y,_,M,b)=>{for(let A of[-1,1])for(let R of M)y.in([A*_,b,R,0,0,xt/2],()=>{y.drum(b,.13,D.ink,0,-.065,0,{seg:12,b:.03}),y.drum(b*.5,.15,D.steel,0,-.075,0,{seg:10,b:.02})})};t.part("bus",null,()=>{let y=t.g;y.box(.78,.82,2,D.red,0,.62,0,{r:.13}),y.box(.72,.09,1.86,D.white,0,1.05,0,{r:.04});for(let _ of[-1,1]){for(let M=0;M<5;M++)y.as(de.win,()=>y.box(.02,.28,.28,D.glass,_*.392,.76,-.76+M*.37,{r:0}),1);y.box(.02,.08,1.82,D.yellow,_*.392,.5,0,{r:0})}for(let _ of[1,-1]){y.as(de.win,()=>y.box(.6,.36,.02,D.glass,0,.74,_*1,{r:0}),1);for(let M of[-1,1])y.as(de.lamp,()=>y.ball(M*.26,.42,_*1,[.07,.07,.03],_>0?"#fff3c4":"#ff5a4a",7,5),1)}k(y,.33,[-.62,.62],.19)}),t.part("auto",null,()=>{let y=t.g;y.box(.56,.32,.86,D.teal,0,.32,-.04,{r:.07}),y.box(.5,.2,.32,D.teal,0,.3,.42,{r:.08});for(let[_,M]of[[-1,-.4],[1,-.4],[-1,.3],[1,.3]])y.tube([[_*.25,.44,M],[_*.24,.86,M*.9]],.024,D.ink,{seg:5,n:1});y.box(.6,.1,.88,D.yellow,0,.9,-.06,{r:.05}),y.box(.54,.34,.06,D.yellow,0,.66,-.42,{r:.025}),y.as(de.lamp,()=>y.ball(0,.36,.6,.055,"#fff3c4",7,5),1),y.ball(0,.62,.08,.11,"#b9774a",8,6),y.box(.2,.2,.14,D.white,0,.46,.06,{r:.05}),k(y,.24,[-.28],.13),y.in([0,.12,.44,0,0,xt/2],()=>y.drum(.12,.1,D.ink,0,-.05,0,{seg:12,b:.02}))});let Y=(y,_)=>()=>{let M=t.g,b=(A,R,W)=>{let lt=W*2*xt,gt=Math.cos(lt);return[Math.sin(lt)*.3*A*(1-.35*Math.max(0,gt)**3),R+.1*Math.abs(gt)**3*(R>0?1:0),gt*.72*(.55+.45*A)]};M.grid(18,3,(A,R)=>b(.55+.45*R,-.06+R*.3,A),y),M.grid(18,1,(A,R)=>b(R?.86:1,.24,A),D.white),M.grid(18,2,(A,R)=>b(.86*(1-R),.24-.1*Math.min(1,R*2),A),"#e0a468"),M.tube([[0,.1,.05],[0,1.25,.05]],.025,D.white,{seg:5,n:1});for(let A of[0,1]){M.plate([[.03,.3],[.03,1.2],[.03,.3]].slice(0,0).concat([[.05,.32],[.62,.36],[.05,1.2]]),null,.02,_,0,0,.05,{b:0,back:!0,ry:xt/2});break}M.plate([[-.05,.36],[-.05,1.05],[-.42,.4]],null,.02,D.white,0,0,.05,{b:0,back:!0,ry:xt/2})};t.part("boat0",null,Y(D.coral,D.yellow)),t.part("boat1",null,Y(D.blue,D.pink)),[[D.red,D.yellow],[D.blue,D.white],[D.lime,D.teal],[D.pink,D.orange]].forEach(([y,_],M)=>t.part("kite"+M,null,()=>{let b=t.g;b.plate([[0,-.5],[.4,0],[0,.36]],null,.03,y,0,0,0,{b:0,back:!0}),b.plate([[0,-.5],[0,.36],[-.4,0]],null,.03,_,0,0,0,{b:0,back:!0});for(let A=0;A<3;A++)b.ball(Math.sin(A*2)*.07,-.62-A*.19,0,[.09,.05,.02],A%2?y:_,6,4)}));for(let y=0;y<3;y++)t.part("cloud"+y,null,()=>{for(let[_,M,b]of[[0,0,.62],[.62,-.1,.46],[-.62,-.08,.5],[.2,.28,.44],[1.05,-.2,.28],[-1.05,-.2,.3]])t.g.ball(_,M,0,[b,b*.78,b*.72],"#ffffff",12,8)});return{lamps:e,spots:i,blob:s,objs:r}}var rc=[[[-1.55,.5],[-1.55,1.2],[-1.55,2],[-1.55,2.8],[-2.7,3.6],[-2.85,4.9],[-1.4,5.7],[1.2,6.05],[2.95,5.6],[3.15,4],[3.1,3],[3.1,2],[3,.8],[1.6,.25],[0,.15]],[[-4.7,5.95],[-3.9,5.4],[-2.8,5.02],[-1.5,5.75],[1.2,6.05],[3,5.75],[4.7,5.35],[3.1,5.85],[1.2,6.12],[-1.5,5.85],[-2.8,5.12],[-3.95,5.5]],[[-3.9,.5],[-2.8,.32],[-1.2,.3],[1.2,.05],[2.8,.22],[3.3,-.05],[2.7,.35],[1.2,.2],[-1.2,.45],[-2.8,.45]]],eu=(n,t)=>{for(let e of[-1.55,3.1])if(Math.abs(n-e)<.55){let i=(t-mi(e))/1.35;if(Math.abs(i)<1)return Wt+.04+.42*(1-i*i)}return Wt+.04};var _e={short:1,long:2,bun:3,curls:4,scarf:5,turban:6,saree:7,coat:8,bag:9,book:10,phone:11,paper:12,trousers:13,glasses:14,beard:15};function J0(){let n=new Di,t=n.box.bind(n),e={skin:1,top:2,leg:3,hair:4},i=(o,l,c)=>{n.part=o+l*8,n.g=c/8},s="#ffffff";n.box=(o,l,c,f,p,u,d,g={})=>t(o,l,c,f,p,u,d,(g.r??0)>=.06?g:{...g,r:0});let r=n.ball.bind(n);n.ball=(o,l,c,f,p,u,d)=>r(o,l,c,f,p,Math.min(u,6),Math.min(d,4));for(let o of[-1,1])i(o<0?1:2,0,e.leg),n.box(.17,.34,.19,s,o*.1,.2,0,{r:.045}),i(o<0?1:2,0,0),n.box(.17,.09,.25,"#3a2a3a",o*.1,.045,.03,{r:.03});i(0,0,e.top),n.box(.43,.42,.27,s,0,.56,0,{r:.075}),i(0,_e.saree,e.leg),n.turn([[.24,.06],[.2,.4],[.17,.5]],s,0,0,0,{seg:10}),n.tube([[-.19,.44,.13],[0,.6,.17],[.17,.77,.06],[.16,.6,-.15]],[[.07,.03],[.08,.03],[.07,.03],[.09,.03]],s,{seg:6,n:9}),i(0,_e.coat,0);for(let o of[-1,1])n.box(.17,.56,.31,s,o*.145,.5,0,{r:.06});n.box(.44,.56,.08,s,0,.5,-.125,{r:.03}),i(0,_e.bag,0),n.box(.3,.32,.15,"#1f35e0",0,.57,-.2,{r:.05}),n.box(.2,.13,.05,"#4d63ff",0,.5,-.285,{r:.02});for(let o of[-1,1])i(o<0?3:4,0,e.top),n.box(.13,.24,.17,s,o*.285,.65,0,{r:.06}),i(o<0?3:4,0,e.skin),n.box(.115,.2,.14,s,o*.285,.46,0,{r:.05}),i(o<0?3:4,_e.coat,0),n.box(.145,.3,.185,s,o*.287,.62,0,{r:.055});i(4,_e.book,0),n.box(.05,.24,.18,"#ff6b4f",.3,.38,.1,{r:.015}),i(4,_e.phone,0),n.box(.04,.15,.08,"#10131f",.29,.36,.07,{r:.012}),i(4,_e.paper,0),n.box(.3,.22,.02,"#fffaf0",.27,.32,.08,{r:0}),n.box(.18,.03,.022,"#1f35e0",.27,.37,.082,{r:0}),i(5,0,e.skin),n.box(.42,.38,.38,s,0,1,0,{r:.115});for(let o of[-1,1])n.ball(o*.215,.985,0,[.035,.055,.045],s,6,4);i(5,0,0);for(let o of[-1,1])n.ball(o*.085,1,.19,[.027,.04,.012],"#10131f",7,5);n.tube([[-.055,.915,.19],[0,.895,.195],[.055,.915,.19]],.011,"#7a2a20",{seg:4,n:5});let a=(o=0)=>n.box(.46,.18,.43,s,0,1.14+o,-.01,{r:.085});i(5,_e.short,e.hair),a(),n.box(.45,.24,.12,s,0,1.05,-.16,{r:.05}),i(5,_e.long,e.hair),a(),n.box(.46,.5,.14,s,0,.93,-.17,{r:.065});for(let o of[-1,1])n.box(.08,.34,.2,s,o*.215,.98,-.02,{r:.035});i(5,_e.bun,e.hair),a(),n.box(.45,.28,.12,s,0,1.03,-.16,{r:.05}),n.ball(0,1.16,-.27,.12,s,9,6),i(5,_e.curls,e.hair);for(let o=0;o<11;o++){let l=o/11*2*xt;n.ball(Math.sin(l)*.17,1.16+o%2*.03,Math.cos(l)*.15-.03,.105,s,7,5)}n.ball(0,1.24,-.02,.15,s,8,5),n.box(.44,.2,.1,s,0,1.04,-.17,{r:.05}),i(5,_e.scarf,e.hair),n.box(.49,.24,.46,s,0,1.12,-.02,{r:.11}),n.box(.47,.42,.2,s,0,.96,-.15,{r:.09}),n.box(.38,.12,.36,s,0,.8,0,{r:.05});for(let o of[-1,1])n.box(.08,.4,.36,s,o*.21,.98,-.01,{r:.035});i(5,_e.turban,e.hair),n.turn([[.2,0],[.27,.05],[.28,.13],[.2,.22],[0,.26]],s,0,1.08,-.01,{seg:14}),i(5,_e.glasses,0);for(let o of[-1,1])n.tube(Array.from({length:7},(l,c)=>[o*.09+Math.cos(c*xt/3)*.068,1+Math.sin(c*xt/3)*.062,.205]),.012,"#1b2360",{seg:4,n:12,cap:[0,0]});return i(5,_e.beard,e.hair),n.box(.38,.14,.16,s,0,.86,.115,{r:.055}),n.build()}var $0=["#f6cda2","#e3a878","#c98a5a","#a06a42","#7e4f31"],K0=["#1d1714","#2b1d18","#4a2b1c"],xr=["#ff6b4f","#1f8fff","#ffc531","#12a594","#8a5cf0","#ff7fa8","#43b75f","#ffffff","#f0412f","#ff9a3c"],Q0=["#27367e","#3f4a78","#fff1da","#5b3a2a","#1b6e78"];function nu(n){let t=n.length,e=J0(),i=new Ei;i.index=e.index;for(let u of["position","normal","aC","aL","aP"])i.setAttribute(u,e.attributes[u]);i.instanceCount=t;let s=(u,d,g=Float32Array,w=!1)=>{let m=new ii(new g(t*d),d,w);return i.setAttribute(u,m),m},r=s("iP",4),a=s("iA",4),o=s("iK",1),l=[1,2,3,4].map(u=>s("i"+u,4,Uint8Array,!0));r.setUsage(Ii),a.setUsage(Ii);let c=5,f=()=>(c=c*16807%2147483647)/2147483647,p=(u,d,g)=>{let w=parseInt(g.slice(1),16);u.setXYZW(d,(w>>16)/255,(w>>8&255)/255,(w&255)/255,1)};return f(),n.forEach((u,d)=>{let g=Math.floor(f()*6),w=u.old,m=u.saree?_e.bun:g===4&&!u.coat?_e.scarf:g===5?_e.turban:[_e.short,_e.long,_e.bun,_e.curls][g%4],h=1<<m;(m===_e.turban||m===_e.short&&f()<.3)&&(h|=1<<_e.beard);for(let N of["saree","coat","book","phone","paper"])u[N]&&(h|=1<<_e[N]);(f()<.3||u.old)&&(h|=1<<_e.glasses),!u.coat&&!u.saree&&f()<.45&&(h|=1<<_e.bag),o.setX(d,h);let C=xr[(d*3+Math.floor(f()*3))%xr.length];p(l[0],d,$0[Math.floor(f()*5)]),p(l[1],d,C),p(l[2],d,u.saree?xr[(d*5+2)%7]:Q0[Math.floor(f()*5)]),p(l[3],d,m===_e.scarf||m===_e.turban?xr[(d*7+3)%xr.length]:w?"#dcd8d6":K0[Math.floor(f()*3)]),u.i=d,u.size=(u.kid?.5:.68)*(u.saree&&w?.94:1)*(.95+f()*.12)}),{g:i,pos:r,an:a,list:n}}var j0=26*xt/180,Fi=Math.tan(j0/2),iu=32,vr={morning:{sun:[-8,5.2,6.5],sc:"#ffcf96",sk:2.5,sky:"#d6e4ff",gr:"#ffc9a4",hk:1.75,night:0,deep:"#2f7ff0",shal:"#8fe6e8",rim:"#ffd9a8"},day:{sun:[-6,10.5,6.5],sc:"#fff1d6",sk:2.55,sky:"#dcecff",gr:"#ffd0a8",hk:1.8,night:0,deep:"#1f74f0",shal:"#6fe6e6",rim:"#ffffff"},evening:{sun:[-8.5,3.4,2.6],sc:"#ff8f66",sk:.8,sky:"#5a6af2",gr:"#6a3f96",hk:.98,night:1,deep:"#16207a",shal:"#2f49c4",rim:"#ff9f88"}};async function iy(n,{onPick:t,onSlow:e,onLost:i,onFrame:s,onTouch:r,calm:a=!1,time:o="day",dpr:l=Math.min(devicePixelRatio||1,2),shadow:c=2048,light:f=!1,keep:p=!1}={}){let u=new Mo({canvas:n,antialias:!0,alpha:!0,preserveDrawingBuffer:p,powerPreference:"high-performance"});u.setPixelRatio(l),u.shadowMap.enabled=!0,u.shadowMap.type=Ci,u.shadowMap.autoUpdate=!1,u.setClearColor(0,0);let d=new wi,g=new Ai,w=new js,m=new tr;d.add(w,m,m.target),m.castShadow=!0,m.shadow.mapSize.set(c,c),Object.assign(m.shadow.camera,{left:-12.5,right:12.5,top:12,bottom:-11,near:2,far:52}),m.shadow.bias=-7e-4,m.shadow.normalBias=.035,m.shadow.radius=2.6,m.target.position.set(0,1,.5);let h={mode:null,raf:0,now:0,last:0,vis:!0,frames:0,idle:0,slow:16,step:0,spin:0,spinTo:0,tris:0,time:o,live:0,times:[],shadowIn:2,quiet:!1,passes:0},C={uNight:{value:0},uT:{value:0},uAO:{value:null},uAW:{value:0},uRim:{value:new $t},uM:{value:Array.from({length:iu},()=>new oe)},uDeep:{value:new $t},uShal:{value:new $t},uSun:{value:new j},uSc:{value:new $t},uO:{value:null},uW:{value:new be(a?0:1,0,0,0)}},N=U=>{let O=new $s;return O.defines={[U]:1},O.customProgramCacheKey=()=>U,O.onBeforeCompile=$=>{Object.assign($.uniforms,C),$.vertexShader=$.vertexShader.replace("#include <common>",`#include <common>
   attribute vec4 aC,aL;attribute float aP;uniform sampler2D uO;uniform float uT,uAW;uniform vec4 uW;uniform sampler2D uAO;varying vec4 vC,vL;varying vec3 vW,vN2;varying float vAO;
   #ifdef MOVE
   uniform mat4 uM[${iu}];
   #endif
   #ifdef FOLK
   attribute vec4 iP,iA,i1,i2,i3,i4;attribute float iK;
   vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
   #endif`).replace("#include <beginnormal_vertex>",`vec3 objectNormal=normal.xyz;vec3 P=position;vec4 C=aC;vL=aL;vAO=1.;
   #ifdef STILL
   int kk=int(aC.a+.5);if(kk==7){float w=sin(uT*1.3+P.x*2.1+P.z*1.7)*.018*uW.x;P.x+=w*P.y*.35;P.z+=w*.4;}if(kk==6){float a=clamp(length(P.xz-floor(P.xz)),0.,1.);float f=aL.x;}
   if(aP>.5){vec4 o=texelFetch(uO,ivec2(int(aP+.5),0),0);P=o.xyz+(P-o.xyz)*o.w;}
   if(uAW>0.){ivec2 z=textureSize(uAO,0);vec4 q=texelFetch(uAO,ivec2(gl_VertexID%z.x,gl_VertexID/z.x),0);vAO=mix(1.,q.r/max(q.g,.08),uAW);}
   #endif
   #ifdef MOVE
   {mat4 M=uM[int(aP+.5)];P=(M*vec4(P,1.)).xyz;objectNormal=mat3(M)*objectNormal;}
   #endif
   #ifdef FOLK
   {float q=aP+.5,look=floor(q/8.),part=floor(mod(q,8.));int slot=int(aL.y*8.+.5);int m=int(iK+.5);bool on=look<.5||((m>>int(look))&1)==1;if(((m>>7)&1)==1&&(part==1.||part==2.)&&look<.5&&P.y>.09)on=on;vec3 N=objectNormal;
    float ph=iA.x,am=iA.y,hail=floor(iA.z),sit=iA.w>9.5?1.:0.;float s=part==1.||part==4.?1.:-1.;if(part==1.||part==2.){float a=sin(ph)*s*.62*am-sit*1.45;P.y-=.37;P=rx(P,a);N=rx(N,a);P.y+=.37;}
    if(part==3.||part==4.){float sd=part==4.?1.:-1.;P-=vec3(sd*.28,.74,0.);float a=sin(ph)*s*.6*am-sit*.6;float z=0.;if(part==4.&&hail>0.5&&hail<1.5){z=2.55+sin(uT*7.)*.3*uW.x;a=-.15;}if(hail>1.5){z=sd*2.75;a=-.1;}if(part==4.&&((m>>11)&1)==1){a=-2.2;z=.25;}P=rx(P,a);N=rx(N,a);P=rz(P,z);N=rz(N,z);P+=vec3(sd*.28,.74,0.);}
    if(part==5.){float t=sin(uT*.7+iP.x*3.)*.22*uW.x*(1.-am);P=ry(P,t);N=ry(N,t);}
    P.y+=abs(cos(ph))*.045*am-sit*.17;P*=on?mod(iA.w,10.):0.;P=ry(P,iP.w);N=ry(N,iP.w);P+=iP.xyz;objectNormal=N;if(slot==1)C.rgb=i1.rgb*255.;if(slot==2)C.rgb=i2.rgb*255.;if(slot==3)C.rgb=i3.rgb*255.;if(slot==4)C.rgb=i4.rgb*255.;C.a=0.;vL=vec4(0.);}
   #endif
   vC=vec4(pow(C.rgb/255.,vec3(2.2)),C.a);`).replace("#include <begin_vertex>","vec3 transformed=P;").replace("#include <project_vertex>",`#include <project_vertex>
vW=(modelMatrix*vec4(transformed,1.)).xyz;vN2=objectNormal;`),$.fragmentShader=$.fragmentShader.replace("#include <common>",`#include <common>
   varying vec4 vC,vL;varying vec3 vW,vN2;varying float vAO;uniform float uNight,uT;uniform vec3 uRim,uSun,uSc;uniform vec4 uW;float hs(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}`).replace("#include <color_fragment>",`int kd=int(vC.a+.5);vec3 base=vC.rgb;float fw=fwidth(vW.x)+fwidth(vW.z);if(kd==3&&vN2.y>.8){float a=smoothstep(-.08,.08,sin((vW.x+vW.z*.35)*3.1));base*=mix(1.,.955+.07*a,1.-smoothstep(.2,.6,fw));}
   if(kd==4&&vN2.y>.8){vec2 q=vW.xz*3.1;q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);float e=max(f.x,f.y),w=fwidth(q.x)+fwidth(q.y);base*=1.-.12*smoothstep(.44-w,.47+w*.2,e)*(1.-smoothstep(.3,.9,w));base*=.98+.05*hs(floor(q));}
   if(kd==5){float a=sin(vW.y*13.+uT*7.*uW.x+sin(vW.x*21.)*1.4);base=mix(vec3(.30,.72,.95),vec3(1.),smoothstep(.1,.7,a)*.75+.15);}diffuseColor.rgb=base;`).replace("#include <aomap_fragment>","float ao=clamp(vAO*1.12,0.,1.);ao=mix(.36,1.,ao);vec3 tint=mix(vec3(ao*.92,ao*.86,ao),vec3(1.),ao);reflectedLight.indirectDiffuse*=tint*ao;reflectedLight.directDiffuse*=mix(.72,1.,ao);").replace("#include <opaque_fragment>",`vec3 nn=normalize(vN2),vv=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(nn,vv),0.),3.);outgoingLight+=uRim*fr*.16*(base*.7+.3)*ao;vec3 hv=normalize(uSun+vv);if(kd!=3&&kd!=4&&kd!=9)outgoingLight+=uSc*pow(max(dot(nn,hv),0.),34.)*.10*ao;
   outgoingLight+=base*vec3(1.,.62,.30)*vL.x*vL.x*1.75*uNight;
   #ifndef STILL
   outgoingLight+=base*vec3(1.,.72,.5)*uNight*.42*(.55+.45*max(nn.z,0.));
   #endif

   if(kd==1){float on=vL.y,fl=smoothstep(.0,.25,uNight*1.6-vL.z*.6);vec3 g=mix(vec3(1.,.27,.03),vec3(1.,.50,.11),vL.z)*1.1;outgoingLight=mix(outgoingLight+base*.10,g,on*fl*.94);outgoingLight+=vec3(.20)*fr;}
   if(kd==2){float fl=uNight;outgoingLight=mix(outgoingLight+base*.12,mix(base,vec3(1.,.86,.55),.25)*1.22,clamp(fl*(.55+vL.y),0.,1.));}if(kd==8)outgoingLight=mix(outgoingLight,base*1.05,.75);
   #include <opaque_fragment>`)},O},T={STILL:N("STILL"),MOVE:N("MOVE"),FOLK:N("FOLK")};T.MOVE.side=nn;let E=performance.now(),I=async()=>{performance.now()-E>9&&(await new Promise(U=>{let O=new MessageChannel;O.port1.onmessage=()=>{O.port1.close(),U()},O.port2.postMessage(0)}),E=performance.now())},B=new Di,v={g:new Di,n:0,parts:{},part(U,O,$,at=0){let st=v.n++;return v.g.part=st,$(),v.parts[U]={i:st,at:O,ry:at},st}},L=tu(B,v),F;for(;!(F=L.next()).done;)await I();let{lamps:z,spots:q,blob:Z,objs:k}=F.value,Y=k.length,y=new Float32Array(256*4),_=new rs(y,256,1,rn,un),M=new Float32Array(Y).fill(1),b=new Float32Array(Y).fill(1);k.forEach((U,O)=>{y.set([U[0],U[1],U[2],1],O*4)}),_.needsUpdate=!0,C.uO.value=_;let A={page:"syllabus",hour:"certificate",minute:"certificate",chest:"doctors",swing:"parents",ticket:"fees",mark:"questions",wheel:"free",handset:"contact",wifi0:"online",wifi1:"online",wifi2:"online"},R=U=>k.findIndex(O=>O[4]===U);{let U=B.l,O=B.p,$=B.n;for(let[at,st,V,pt,Mt]of z){let vt=pt*1.9,bt=vt*vt;for(let ht=0,Gt=O.length/3;ht<Gt;ht++){let wt=at-O[ht*3],Ot=V-O[ht*3+2];if(wt>vt||wt<-vt||Ot>vt||Ot<-vt)continue;let kt=st-O[ht*3+1],re=wt*wt+kt*kt+Ot*Ot;if(re>bt)continue;let Re=Math.sqrt(re)+.001,te=.35+.65*Math.max(0,($[ht*3]*wt+$[ht*3+1]*kt+$[ht*3+2]*Ot)/Re),he=Mt*te*Math.pow(1-Re/vt,2)*1;U[ht*4]=Math.min(255,Math.sqrt((U[ht*4]/255)**2+he*.8)*255)}await I()}}let W=B.build();W.boundingSphere=new qn(new j,40);let lt=new De(W,T.STILL);lt.castShadow=lt.receiveShadow=!0;{let U=new us;U.onBeforeCompile=O=>{O.uniforms.uO=C.uO,O.vertexShader=O.vertexShader.replace("#include <common>",`#include <common>
attribute float aP;uniform sampler2D uO;`).replace("#include <begin_vertex>","vec3 transformed=position;if(aP>.5){vec4 o=texelFetch(uO,ivec2(int(aP+.5),0),0);transformed=o.xyz+(transformed-o.xyz)*o.w;}")},lt.customDepthMaterial=U}lt.frustumCulled=!1,d.add(lt);let gt=v.g.build(),ft=new De(gt,T.MOVE);ft.receiveShadow=!0,ft.frustumCulled=!1,d.add(ft),h.tris=(B.i.length+v.g.i.length)/3,await I();let It=[];rc.forEach((U,O)=>{let $=[7,6,5][O];for(let at=0;at<$;at++)It.push({walk:O,t:(at+.35*(at%2))/$,v:.42+at*7%5*.05,side:(at*5%3-1)*.13,dir:1,saree:at%5===3,kid:at%6===5})});for(let U=0;U<8;U++)It.push({ramp:U%2?1:-1,t:U/8,v:.35,side:0});let J=nu([...q,...It]),it=new De(J.g,T.FOLK);it.receiveShadow=!0,it.frustumCulled=!1,d.add(it),h.tris+=J.g.index.count/3*J.list.length;let Tt=rc.map(U=>{let O=[...U,U[0],U[1],U[2]],$=U.length,at=pt=>{let Mt=(pt%1+1)%1*$,vt=Math.floor(Mt),bt=Mt-vt,ht=O[(vt-1+$)%$],Gt=O[vt%$],wt=O[(vt+1)%$],Ot=O[(vt+2)%$],kt=re=>.5*(2*Gt[re]+(wt[re]-ht[re])*bt+(2*ht[re]-5*Gt[re]+4*wt[re]-Ot[re])*bt*bt+(3*Gt[re]-ht[re]-3*wt[re]+Ot[re])*bt*bt*bt);return[kt(0),kt(1)]},st=0,V=at(0);for(let pt=1;pt<=80;pt++){let Mt=at(pt/80);st+=Math.hypot(Mt[0]-V[0],Mt[1]-V[1]),V=Mt}return{f:at,L:st}}),Bt=Z.length,Et=J.list.length+8,Jt=new Ei;Jt.setAttribute("position",new Se(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1]),3)),Jt.setIndex([0,2,1,0,3,2]);let ve=new ii(new Float32Array((Bt+Et)*4),4),qt=new ii(new Float32Array((Bt+Et)*3),3);ve.setUsage(Ii),Jt.setAttribute("iP",ve),Jt.setAttribute("iS",qt),Jt.instanceCount=Bt+Et,Z.forEach(([U,O,$,at,st,V,pt],Mt)=>{ve.setXYZW(Mt,U,O,$,pt),qt.setXYZ(Mt,at/2,st/2,V)});for(let U=0;U<Et;U++)qt.setXYZ(Bt+U,.2,.17,.5);let ne=new De(Jt,new Ue({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-8,uniforms:{uNight:C.uNight},vertexShader:"attribute vec4 iP;attribute vec3 iS;varying vec2 u;varying float a;void main(){u=position.xz;a=iS.z;vec2 p=position.xz*iS.xy;float c=cos(iP.w),s=sin(iP.w);gl_Position=projectionMatrix*viewMatrix*vec4(iP.x+p.x*c+p.y*s,iP.y+.012,iP.z+p.y*c-p.x*s,1.);}",fragmentShader:"varying vec2 u;varying float a;uniform float uNight;void main(){vec2 q=abs(u);float d=pow(pow(q.x,3.)+pow(q.y,3.),1./3.);gl_FragColor=vec4(.10,.07,.22,a*pow(1.-smoothstep(.1,1.,d),1.5));}"}));ne.frustumCulled=!1,ne.renderOrder=1,d.add(ne);let ce=new De(new Fe,new Ue({transparent:!0,depthWrite:!1,uniforms:{...C},vertexShader:"varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 w;uniform vec3 uDeep,uShal,uSun,uSc;uniform float uT,uNight;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float shore(vec2 p){float a=atan(p.y/8.95,p.x/9.15);vec2 r=vec2(9.15*(1.+.022*sin(3.*a+.6)+.014*sin(5.*a+2.)),8.95*(1.+.02*sin(3.*a+.6)+.016*sin(4.*a+1.)));float l=length(p),k=length(p/r);return l*(1.-1./max(k,.001));}
  void main(){vec2 p=w.xz;float d=shore(p),i=length(p-vec2(${Je[0]},${Je[1]}))-${Je[2]},o=min(d,i);float rv=abs(p.y-(1.75+.42*sin(p.x*.55+.7)))-${Ao};float inl=d<0.&&i>0.?1.:0.;float e=inl>.5?max(-rv,0.)*1.0:max(o,0.);float n=ns(p*1.3+uT*.12),m=ns(p*vec2(2.2,5.)+vec2(uT*.25,-uT*.1));
  vec3 c=mix(uShal,uDeep,smoothstep(.0,2.6,e+n*.5-.2));if(inl>.5)c=mix(uShal,uDeep,.28+.2*n);float r1=smoothstep(.11,.0,abs(e-.12-.05*sin(uT*.8+n*5.))),r2=smoothstep(.055,.0,abs(e-.62-.12*sin(uT*.55+1.)-n*.16))*.65,r3=smoothstep(.04,.0,abs(e-1.25-n*.3-.1*sin(uT*.4)))*.3;if(inl>.5){r2=0.;r3=0.;}c=mix(c,mix(vec3(1.),vec3(.42,.52,.95),uNight),clamp(r1*.85+r2+r3,0.,1.)*(1.-.45*uNight));c+=vec3(1.)*smoothstep(.80,.86,m)*.16*(1.-uNight*.4);
  float g=exp(-max(e-.1,0.)*1.5)*smoothstep(.45,.8,ns(p*vec2(2.1,.9)+vec2(0.,uT*.35)));c=mix(c,vec3(1.,.44,.14),g*.62*uNight);float al=1.-smoothstep(.9,4.3,max(o,0.)+n*.7);gl_FragColor=linearToOutputTexel(vec4(c,al*al));}`}));ce.geometry.setAttribute("position",new Se(new Float32Array([-16,0,-16,-16,0,16,16,0,16,16,0,-16]),3)),ce.geometry.setIndex([0,1,2,0,2,3]),ce.frustumCulled=!1,ce.renderOrder=-1,d.add(ce);let jt=z.filter(U=>U[5]>0),xe=new Fe;xe.setAttribute("position",new Se(new Float32Array(jt.flatMap(U=>[U[0],U[1],U[2]])),3)),xe.setAttribute("s",new Se(new Float32Array(jt.map(U=>U[5])),1)),xe.setAttribute("o",new Se(new Float32Array(jt.map(U=>U[6]||0)),1));let Ae=new os(xe,new Ue({transparent:!0,depthWrite:!1,blending:er,blendEquation:Dn,blendSrc:Ri,blendDst:Ri,uniforms:{uNight:C.uNight,uO:C.uO,k:{value:1}},vertexShader:"attribute float s,o;uniform sampler2D uO;uniform float k,uNight;varying float g;void main(){vec4 p=viewMatrix*vec4(position,1.);p.xyz*=1.-.35/length(p.xyz);gl_Position=projectionMatrix*p;gl_PointSize=s*k/gl_Position.w;if(o>.5)gl_PointSize*=step(.9,texelFetch(uO,ivec2(int(o+.5),0),0).w);g=s>3.?1.:0.;}",fragmentShader:"uniform float uNight;varying float g;void main(){float d=length(gl_PointCoord-.5)*2.;vec3 c=mix(vec3(1.,.60,.24),vec3(.72,1.,.30),g);gl_FragColor=vec4(c*pow(max(0.,1.-d),2.6)*uNight*mix(.62,.42,g),0.);}"}));Ae.frustumCulled=!1,Ae.renderOrder=4,d.add(Ae);let Pe=9,Me=new Fe,me=new Se(new Float32Array((Pe*4+80)*3),3);me.setUsage(Ii),Me.setAttribute("position",me);{let U=[];for(let O=0;O<Pe;O++){let $=O*4;U.push($,$+1,$+2,$,$+2,$+3)}for(let O=0;O<4;O++)for(let $=0;$<9;$++){let at=Pe*4+O*20+$*2;U.push(at,at+1,at+2,at+1,at+3,at+2)}Me.setIndex(U)}let X=new De(Me,new Ue({side:nn,transparent:!0,uniforms:{},vertexShader:"void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(1.,.99,.96,.92);}"}));X.frustumCulled=!1,d.add(X);let ze=()=>{let U=u.getContext();if(!(U.getExtension("EXT_color_buffer_float")||U.getExtension("EXT_color_buffer_half_float")))return;let O=W.attributes.position.count,$=512,at=Math.ceil(O/$),st=new He($,at,{type:fn,minFilter:Ce,magFilter:Ce,depthBuffer:!1}),V=f?640:896,pt=new Ln(V,V),Mt=new He(V,V,{depthTexture:pt,minFilter:Ce,magFilter:Ce}),vt=new oi(-12.5,12.5,12.5,-12.5,1,50),bt=new Ue({side:nn,colorWrite:!1,vertexShader:"void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(1.);}"}),ht=new wi,Gt=new wi,wt=new De(W,bt);wt.frustumCulled=!1,ht.add(wt);let Ot=new Fe;Ot.setAttribute("position",W.attributes.position),Ot.setAttribute("normal",W.attributes.normal);let kt=new Ue({glslVersion:hr,depthTest:!1,depthWrite:!1,transparent:!0,blending:er,blendEquation:Dn,blendSrc:Ri,blendDst:Ri,uniforms:{t:{value:pt},V:{value:new oe},d:{value:new j},z:{value:[$,at]}},vertexShader:"uniform mat4 V;uniform vec3 d;uniform vec2 z;out vec3 p;out float w;void main(){w=max(dot(normalize(normal.xyz),d)+.12,0.);vec4 q=V*vec4(position+normal.xyz*.055+d*.03,1.);p=q.xyz*.5+.5;float i=float(gl_VertexID);gl_Position=vec4((vec2(mod(i,z.x),floor(i/z.x))+.5)/z*2.-1.,0.,1.);gl_PointSize=1.;}",fragmentShader:"uniform highp sampler2D t;in vec3 p;in float w;out vec4 o;void main(){float s=texture(t,p.xy).r;o=vec4(p.z<=s+.0012?w:0.,w,0.,1.);}"}),re=new os(Ot,kt);re.frustumCulled=!1,Gt.add(re);let Re=u.autoClear;u.autoClear=!1,u.setRenderTarget(st),u.clear();let te=f?34:56;for(let he=0;he<te;he++){let En=(he+.5)/te,fe=Math.sqrt(1-En*.97),xn=Math.sqrt(1-fe*fe),zn=he*2.39996,Es=new j(Math.cos(zn)*xn,fe,Math.sin(zn)*xn);vt.position.copy(Es).multiplyScalar(26).add(new j(0,1.5,.4)),vt.up.set(0,Math.abs(fe)>.95?0:1,Math.abs(fe)>.95?1:0),vt.lookAt(0,1.5,.4),vt.updateMatrixWorld(),u.setRenderTarget(Mt),u.clear(),u.render(ht,vt),kt.uniforms.V.value.multiplyMatrices(vt.projectionMatrix,vt.matrixWorldInverse),kt.uniforms.d.value.copy(Es),u.setRenderTarget(st),u.render(Gt,vt)}u.setRenderTarget(null),u.autoClear=Re,Mt.dispose(),pt.dispose(),bt.dispose(),kt.dispose(),C.uAO.value=st.texture,C.uAW.value=1},pe=new $t,P={},x=["sk","hk","night"],K=["sc","sky","gr","deep","shal","rim"],nt=(U,O,$)=>{for(let st of x)P[st]=U[st]+(O[st]-U[st])*$;for(let st of K)(P[st]??(P[st]=new $t)).set(U[st]).lerp(pe.set(O[st]),$);P.sun=U.sun.map((st,V)=>st+(O.sun[V]-st)*$),m.color.copy(P.sc),m.intensity=P.sk,w.color.copy(P.sky),w.groundColor.copy(P.gr),w.intensity=P.hk,C.uNight.value=P.night,C.uDeep.value.copy(P.deep),C.uShal.value.copy(P.shal),C.uRim.value.copy(P.rim),C.uSc.value.copy(P.sc).multiplyScalar(P.sk/2.5);let at=new j(...P.sun).normalize();C.uSun.value.copy(at),m.position.copy(at).multiplyScalar(27).add(m.target.position),m.updateMatrixWorld(),m.target.updateMatrixWorld()},ot=null,St=(U,O)=>{let $={...P,sun:[...P.sun]};for(let at of K)$[at]="#"+P[at].getHexString();h.time=U,O?ot={a:$,b:vr[U],t:0,dur:O}:(nt(vr[U],vr[U],0),ot=null,h.shadowIn=2)};nt(vr[o],vr[o],0);let mt={x:0,y:0,z:0,yaw:0,pitch:0,d:40},rt={x:0,y:0,w:1,h:1},ut=Object.keys(mt),yt=1,Ft=1,Rt=()=>[0,0,1,1],_t=null,Vt=[];for(let U=0;U<20;U++){let O=U/20*2*xt;Vt.push([Math.cos(O)*9.3,.1,Math.sin(O)*9.1])}Vt.push([Je[0]+1.6,0,Je[1]+1.4],[Je[0],3.4,Je[1]],[Je[0]-1,0,Je[1]+1.9],[-.25,9.3,-3.15],[-4.7,5.4,-3.7],[4.3,6.1,-3.7],[-9.6,2.2,6.1]);let Xt=new j,Kt=new oe,H=()=>rt.w*yt/(rt.h*Ft)<1.12?1:1.42;function Ct(U){let O=U<1.2?.76:.62,$=-.1,at=new j(Math.sin($)*Math.cos(O),Math.sin(O),Math.cos($)*Math.cos(O)),st=new j(Math.cos($),0,-Math.sin($)),V=at.clone().cross(st),pt=new j(0,1,0),Mt=42;for(let vt=0;vt<30;vt++){let bt=[9,-9,9,-9];for(let ht of Vt){let Gt=new j(...ht).sub(pt),wt=Mt-Gt.dot(at),Ot=Gt.dot(st)/wt/Fi/U,kt=Gt.dot(V)/wt/Fi;bt=[Math.min(bt[0],Ot),Math.max(bt[1],Ot),Math.min(bt[2],kt),Math.max(bt[3],kt)]}pt.addScaledVector(st,(bt[0]+bt[1])/2*Fi*U*Mt*.8).addScaledVector(V,(bt[2]+bt[3])/2*Fi*Mt*.8),Mt*=1+(Math.max(bt[1]-bt[0],bt[3]-bt[2])/2/.985-1)*.7}return{x:pt.x,y:pt.y,z:pt.z,yaw:$,pitch:O,d:Mt}}let ct={},At=U=>{let O=H();if(!U)return ct[O]??(ct[O]=Ct(O));let $=we[U];return{x:$.at[0],y:$.at[1]+$.cy,z:$.at[2],yaw:$.at[0]<-3.5?-.34:$.at[0]<-1?-.16:$.at[0]>3.5?.34:$.at[0]>1?.16:-.18,pitch:$.pitch,d:$.r/Fi/Math.min(1,O)*(O<1.2?1.2:1.16)}};function Dt(){let U=mt.yaw+h.spin,O=mt.pitch,$=Math.cos(O),at=mt.d,st=mt.x,V=mt.z;if(!h.mode&&!_t||_t&&!_t.id){let Ot=Math.sin(h.spin*(_t?_t.k:1)),kt=Math.cos(h.spin*(_t?_t.k:1));[st,V]=[mt.x*kt+mt.z*Ot,mt.z*kt-mt.x*Ot]}g.position.set(st+Math.sin(U)*$*at,mt.y+Math.sin(O)*at,V+Math.cos(U)*$*at),g.up.set(0,1,0),Kt.lookAt(g.position,Xt.set(st,mt.y,V),g.up),g.quaternion.setFromRotationMatrix(Kt);let pt=H(),Mt=Math.min(rt.w*yt/pt,rt.h*Ft),vt=2*Fi/Mt,bt=(rt.x+rt.w/2)*yt,ht=(rt.y+rt.h/2)*Ft,Gt=2,wt=at+26;g.projectionMatrix.makePerspective(-bt*vt*Gt,(yt-bt)*vt*Gt,ht*vt*Gt,-(Ft-ht)*vt*Gt,Gt,wt),g.projectionMatrixInverse.copy(g.projectionMatrix).invert(),g.updateMatrixWorld(!0),Ae.material.uniforms.k.value=Mt/Fi/2*u.getPixelRatio()}let dt=(U,O,$,at)=>{if(!U||U==="clinic")return!1;let st=we[U],V=At(U).yaw,pt=O-st.at[0],Mt=$-st.at[2],vt=pt*Math.sin(V)+Mt*Math.cos(V),bt=Math.abs(pt*Math.cos(V)-Mt*Math.sin(V));return vt>.35+at*.5&&bt<st.r*.62+at&&!(Math.hypot(pt,Mt)<st.r*.45)},Ht=U=>{for(let O=1;O<Y;O++)b[O]=k[O][4]!==U&&dt(U,k[O][0],k[O][2],k[O][3])?0:1},zt=U=>{[rt.x,rt.y,rt.w,rt.h]=Rt(U)};function ye(U,O=1.05){if(Ht(U),!O||a){M.set(b);for(let pt=1;pt<Y;pt++)y[pt*4+3]=M[pt];_.needsUpdate=!0;for(let pt=0;pt<Bt;pt++)Z[pt][7]&&qt.setZ(pt,Z[pt][5]*M[Z[pt][7]]);h.shadowIn=2}let $={...rt};zt(U);let at=At(U),st={...rt};if(!O||a){Object.assign(mt,at),h.spin=h.spinTo=0,_t=null;return}Object.assign(rt,$);let V={...mt,yaw:mt.yaw+h.spin};if(!h.mode||!U){let pt=Math.sin(h.spin),Mt=Math.cos(h.spin);h.was||([V.x,V.z]=[mt.x*Mt+mt.z*pt,mt.z*Mt-mt.x*pt])}h.spin=h.spinTo=0,Object.assign(mt,V),_t={id:U,a:V,g:at,p0:$,p1:st,t:0,dur:O,k:1,hop:Math.min(3.5,Math.hypot(V.x-at.x,V.z-at.z)*.22)*(h.was&&U?1:.25)}}let ue=C.uM.value,Ke=new gn,an=new wn,Eo=new j(1,1,1),Co=new j,Oi={},Ie=(U,O,$,at,st=0,V=0,pt=0,Mt=1)=>{let vt=Oi[U]??(Oi[U]=A[U]?R(A[U]):0);vt&&M[vt]<1&&(Mt*=Math.max(1e-4,M[vt]),$=k[vt][1]+($-k[vt][1])*M[vt]),ue[v.parts[U].i].compose(Xt.set(O,$,at),Ke.setFromEuler(an.set(V,st,pt,"YXZ")),Co.set(Mt,Mt,Mt))},Ro=U=>h.mode===U?1:0,ke={},Bi=[],Jn={bus:.0185},Le={t:.74,v:0,wait:0},yr=[[-6.9,8.3,-4.6,1.15],[7.2,7.6,-5.2,1],[-8.9,5.7,-.4,.85],[8.7,5.2,1.2,.8]],Mr=[[-3,3.9,-5.5],[2.5,4.4,-5.2],[-6.7,2.6,-2.1],[6.5,2.8,-1.9]];function gi(U){let O=h.now,$=a?0:1;for(let V in we)ke[V]=(ke[V]||0)+(Ro(V)-(ke[V]||0))*(1-Math.exp(-U*3));let at=V=>v.parts[V].at,st=V=>v.parts[V].ry;{let V=O*(.16+.14*ke.syllabus)%1,pt=ys(0,.55,V);Ie("page",...at("page"),st("page"));let Mt=new oe().compose(Xt.set(...at("page")),Ke.setFromEuler(an.set(0,st("page"),0)),Eo),vt=new oe().makeRotationX(.62),bt=new oe().makeRotationZ($*pt*2.95+.08),ht=vt.clone().invert();ue[v.parts.page.i].copy(Mt.multiply(vt).multiply(bt).multiply(ht))}{let V=we.certificate,pt=new Date(Date.now()+(330+new Date().getTimezoneOffset())*6e4),Mt=pt.getMinutes()+pt.getSeconds()/60,vt=pt.getHours()%12+Mt/60,bt=Math.cos(V.ry),ht=Math.sin(V.ry),Gt=.905,wt=V.at[0]+Gt*ht,Ot=V.at[2]+Gt*bt,kt=ke.certificate*Math.max(0,1-(h.live||0)/2.2)*$*6.28;Ie("hour",wt,V.at[1]+2.58,Ot,V.ry,0,-vt/12*2*xt-kt/12),Ie("minute",wt+.012*ht,V.at[1]+2.58,Ot+.012*bt,V.ry,0,-Mt/60*2*xt-kt)}Ie("chest",...at("chest"),st("chest"),0,Math.sin(O*1.5)*(.05+.13*ke.doctors)*$),Ie("swing",...at("swing"),st("swing"),Math.sin(O*1.7)*(.16+.3*ke.parents)*$),Ie("ticket",at("ticket")[0],at("ticket")[1]+Math.sin(O*1.6)*.035*$,at("ticket")[2],st("ticket")+Math.sin(O*.9)*(.12+.3*ke.fees)*$,0,0,1+.07*ke.fees),Ie("mark",at("mark")[0],at("mark")[1]+Math.sin(O*1.4)*.05*$,at("mark")[2],Math.sin(O*.8)*.5*$+ke.questions*Math.sin(O*1.6)*.5*$,0,0,1+.12*ke.questions),h.wh=(h.wh||0)+U*(.35+2.6*ke.free)*$,Ie("wheel",...at("wheel"),st("wheel"),0,h.wh);{let V=O*.35%1,pt=(V<.32?Math.sin(O*44)*.07:0)*$*(.6+ke.contact);Ie("handset",at("handset")[0],at("handset")[1]+Math.abs(pt)*.5,at("handset")[2],st("handset"),0,pt)}for(let V=0;V<3;V++){let pt=O*.55%1,Mt=$?.86+.2*Math.exp(-Math.pow((pt-.25-V*.17)/.1,2)):1;Ie("wifi"+V,...at("wifi"+V),0,0,0,V?Math.max(.001,Mt):1)}{let pt=((.984-Le.t)%1+1)%1,Mt=pt<.09||pt>.985;if(Le.wait>0)Le.wait-=U,Le.v=0,Le.wait<=0&&(Le.t+=.02);else{let bt=Mt&&pt<.09?Math.max(.0016,.019*Math.sqrt(pt/.09)):.019;Le.v+=(bt-Le.v)*(1-Math.exp(-U*3)),Le.t=(Le.t+Le.v*U*$)%1,pt<.0018&&$&&(Le.wait=4.5)}let vt=(bt,ht,Gt)=>{let wt=Bn((ht+1)%1),Ot=Bn((ht+1.006)%1),kt=Math.atan2(Ot[0]-wt[0],Ot[2]-wt[2]),re=-Math.atan2(Ot[1]-wt[1],Math.hypot(Ot[0]-wt[0],Ot[2]-wt[2])),Re=wt[0]+Math.cos(kt)*Gt,te=wt[2]-Math.sin(kt)*Gt,he=h["v"+bt]=(h["v"+bt]??1)+((dt(h.mode,Re,te,.9)&&h.mode!=="week"?0:1)-(h["v"+bt]??1))*(1-Math.exp(-U*7));return Ie(bt,Re,wt[1]+.01,te,kt,re,0,Math.max(1e-4,he)),h.bf=he,[Re,wt[1],te,kt]};Bi[0]=[...vt("bus",Le.t,0),.55,1.25,.6*h.bf],h.au=((h.au??.42)-.0125*U*$+1)%1;{let bt=h.au,ht=Bn(bt),Gt=Bn((bt+.994)%1),wt=Math.atan2(Gt[0]-ht[0],Gt[2]-ht[2]),Ot=-Math.atan2(Gt[1]-ht[1],Math.hypot(Gt[0]-ht[0],Gt[2]-ht[2])),kt=(Math.abs((bt-Le.t+1.5)%1-.5)<.045,0);Ie("auto",ht[0]*(1-kt),ht[1]+.01,ht[2],wt,Ot,0,Math.abs((bt-Le.t+1.5)%1-.5)<.04?1e-4:.92),Bi[1]=[ht[0],ht[1],ht[2],wt,.42,.65,Math.abs((bt-Le.t+1.5)%1-.5)<.04?0:.55]}}{let V=O*.018*$,pt=2.25+Math.sin(V*2)*.35,Mt=Math.cos(pt)*11,vt=Math.sin(pt)*10.5;Ie("boat0",Mt,.02+Math.sin(O*1.2)*.025*$,vt,-1.2+Math.sin(O*.4)*.12,0,Math.sin(O*1.1)*.05*$,1.05);let bt=.62+Math.sin(V*2.4+1)*.22;Ie("boat1",Math.cos(bt)*11.3-.2,.02+Math.sin(O*1.1+2)*.025*$,Math.sin(bt)*7.6-1.4,.6+Math.sin(O*.35)*.12,0,Math.sin(O+1)*.05*$,.95)}for(let V=0;V<4;V++){let[pt,Mt,vt,bt]=yr[V],ht=pt+Math.sin(O*.5+V*2)*.35*$,Gt=Mt+Math.sin(O*.8+V)*.22*$;Ie("kite"+V,ht,Gt,vt,g.yawV||0,-.1,.25*Math.sin(O*.7+V*1.7)*$+(V%2?-.2:.2),bt*1.25);let wt=Mr[V];for(let Ot=0;Ot<10;Ot++){let kt=Ot/9,re=Pe*4+V*20+Ot*2,Re=wt[0]+(ht-wt[0])*kt,te=wt[1]+(Gt-.55*bt-wt[1])*kt-.7*4*kt*(1-kt)*.5,he=wt[2]+(vt-wt[2])*kt;me.setXYZ(re,Re-.011,te,he),me.setXYZ(re+1,Re+.011,te,he)}}for(let V=0;V<3;V++){let pt=[-8.7,10,-2.5][V]+Math.sin(O*.05+V)*.5*$;Ie("cloud"+V,pt,[5.2,5.6,8.2][V],[-8.4,-9.5,-13][V],g.yawV||0,0,0,[.95,1.1,.9][V])}for(let V=0;V<Pe;V++){let pt=O*.16*$+V*.13+(V>4?2.6:0),Mt=6.2+V%3*.5+(V>4?1.6:0),vt=Math.cos(pt)*Mt-.2,bt=Math.sin(pt)*Mt*.8-2.6,ht=8+V%4*.24-(V>4?1.6:0)+Math.sin(O+V)*.1*$,Gt=Math.sin(O*9+V*1.7)*.13*$+.05,wt=-Math.sin(pt),Ot=Math.cos(pt)*.8,kt=.23;me.setXYZ(V*4,vt+wt*kt*.55,ht,bt+Ot*kt*.55),me.setXYZ(V*4+1,vt-Ot*kt*1.35,ht+Gt,bt+wt*kt*1.35),me.setXYZ(V*4+2,vt-wt*kt*.25,ht,bt-Ot*kt*.25),me.setXYZ(V*4+3,vt+Ot*kt*1.35,ht+Gt,bt-wt*kt*1.35)}me.needsUpdate=!0;for(let V of J.list){let pt,Mt,vt,bt,ht=0,Gt=0,wt=0;if(V.walk!=null){let Ot=Tt[V.walk];V.t+=V.v*U*$/Ot.L;let kt=Ot.f(V.t),re=Ot.f(V.t+.004);bt=Math.atan2(re[0]-kt[0],re[1]-kt[1]),pt=kt[0]+Math.cos(bt)*(V.side+.12),vt=kt[1]-Math.sin(bt)*(V.side+.12),Mt=eu(pt,kt[1]),ht=1,Gt=V.t*Ot.L*11}else if(V.ramp){V.t=(V.t+V.v*U*$/30*V.ramp+1)%1;let Ot=V.t,kt=.62+Ot*1.55*2*xt,re=2.86-Ot*1.22,Re=we.clinic.at;pt=Re[0]+Math.sin(kt)*(re-.04),vt=Re[2]+Math.cos(kt)*(re-.04),Mt=Re[1]+.12+4.5*ys(-.04,1.04,Ot),bt=kt+xt/2*(V.ramp>0?1:-1),ht=1,Gt=Ot*260,V.place="clinic",V.up=1}else{[pt,Mt,vt]=V.p,bt=V.ry,wt=V.do==="wave"?1:V.do==="cheer"?2:0;let Ot=V.place;wt&&Ot&&!(ke[Ot]>.3)&&(O*.13+V.i*.37)%1>.3&&(wt=0),V.do==="cheer"&&(wt=ke[Ot]>.3||wt?2:0)}J.pos.setXYZW(V.i,pt,Mt,vt,bt),V.f=(V.f??1)+((dt(h.mode,pt,vt,.1)&&V.place!==h.mode?0:1)-(V.f??1))*(1-Math.exp(-U*8)),J.an.setXYZW(V.i,Gt,ht*$,wt,Math.max(.001,V.size*V.f*(V.up?M[1]:1))+(V.sit?10:0)),qt.setZ(Bt+V.i,.5*V.f),ve.setXYZW(Bt+V.i,pt+.04,Mt,vt-.02,bt)}J.pos.needsUpdate=J.an.needsUpdate=!0,Bi.forEach((V,pt)=>{let Mt=Bt+J.list.length+pt;ve.setXYZW(Mt,V[0],V[1],V[2],V[3]),qt.setXYZ(Mt,V[4],V[5],V[6])}),ve.needsUpdate=!0,qt.needsUpdate=!0}for(let U of J.list)if(U.p){let O=9;for(let $ in we){let at=we[$].at,st=Math.hypot(U.p[0]-at[0],U.p[2]-at[2]);st<O&&(O=st,U.place=$)}}function bs(U){h.now+=U,C.uT.value=h.now;let O=!1;if(ot){ot.t+=U;let at=Ui(ot.t/ot.dur);nt(ot.a,ot.b,at*at*(3-2*at)),(h.frames%(f?4:2)===0||at>=1)&&(h.shadowIn=1),at>=1&&(ot=null),O=!0}if(_t){_t.t+=U;let at=Ui(_t.t/_t.dur),st=at<.5?4*at*at*at:1-Math.pow(-2*at+2,3)/2;for(let V of ut)mt[V]=_t.a[V]+(_t.g[V]-_t.a[V])*st;mt.d+=_t.hop*Math.sin(at*xt);for(let V in rt)rt[V]=_t.p0[V]+(_t.p1[V]-_t.p0[V])*st;_t.k=1-st,at>=1&&(_t=null,h.live=0),O=!0}else h.mode&&(h.live+=U);{let at=!1;for(let st=1;st<Y;st++){let V=b[st]-M[st];V&&(at=!0,M[st]=Math.abs(V)<.012?b[st]:M[st]+V*(1-Math.exp(-U*(V>0?7:11))),y[st*4+3]=M[st])}if(at){_.needsUpdate=!0;for(let st=0;st<Bt;st++)Z[st][7]&&qt.setZ(st,Z[st][5]*M[Z[st][7]]);(h.frames%(f?3:2)===0||!b.some((st,V)=>st!==M[V]))&&(h.shadowIn=1),O=!0}}let $=h.spinTo-h.spin;return h.drag==null&&Math.abs(h.sv||0)>.002&&(h.spinTo=_i(h.spinTo+h.sv*U),h.sv*=Math.exp(-U*3.2)),h.spin+=$*(1-Math.exp(-U*12)),Math.abs($)>.001&&(O=!0),g.yawV=mt.yaw+h.spin,gi(U),O}let _i=U=>h.mode?Ui(U,-.6,.6):U;function ws(){Dt(),h.shadowIn>0&&(u.shadowMap.needsUpdate=!0,h.shadowIn--,h.passes++),u.render(d,g),h.frames++,s?.()}function Sr(U){h.times.push(U),h.times.length>240&&h.times.shift(),h.slow=h.slow*.94+U*.06,!(p||!e||h.frames<50||h.frames-(h.since||0)<45)&&h.slow>30&&(h.since=h.frames,h.slow=17,h.step++,h.step===1?(u.setPixelRatio(Math.max(1,u.getPixelRatio()*.75)),u.setSize(yt,Ft,!1)):h.step===2?(u.setPixelRatio(Math.max(.8,u.getPixelRatio()*.8)),u.setSize(yt,Ft,!1),it.visible=!f||!1,Ae.visible=!0):e())}function Ts(U){if(h.raf=0,!h.vis||h.dead)return;let O=h.last?U-h.last:16.7;if(h.quiet&&O<30){h.raf=requestAnimationFrame(Ts);return}h.last=U;let $=Math.min(.05,O/1e3),at=bs($)||h.drag!=null;if(ws(),O<400&&Sr(h.quiet?O/2:O),at?h.idle=0:h.idle+=$,h.quiet=!at,!at&&(a||h.idle>26)){h.last=0;return}h.raf=requestAnimationFrame(Ts)}let Qe=()=>{h.idle=0,h.quiet=!1,!h.raf&&!p&&!h.dead&&(h.last=0,h.raf=requestAnimationFrame(Ts))},zi=U=>{let O=Xt.set(...U).project(g);return[(O.x*.5+.5)*yt,(.5-O.y*.5)*Ft,O.z]},As=(U,O)=>{let $=null,at=1e9;for(let st in we){let V=we[st],pt=zi([V.at[0],V.at[1]+V.cy*.9,V.at[2]]),Mt=zi([V.at[0],V.at[1]+V.top*.92,V.at[2]]),vt=Math.abs(pt[1]-Mt[1]),bt=Math.max(26,vt*(st==="clinic"?.95:1.25)),ht=Math.max(26,vt*1.3),Gt=Math.hypot((U-pt[0])/bt,(O-pt[1])/ht);Gt<1.12&&Gt<at&&(at=Gt,$=st)}return $},br={st:h,view:mt,gl:u,cam:g,scene:d,F:{phone:1,wide:1.42},get mode(){return h.mode},get frame(){return H()},size(U,O,$){U&&O&&(yt=U,Ft=O),$&&(Rt=$),u.setSize(yt,Ft,!1),_t||(zt(h.mode),Object.assign(mt,At(h.mode))),h.shadowIn=Math.max(h.shadowIn,1),Qe()},go(U,O){h.was=h.mode,h.mode=U||null,h.sv=0,ye(U||null,O),Qe()},light(U,O=1.6){U!==h.time&&(St(U,a?0:O),Qe())},anchor(U){let O=we[U],$=zi([O.at[0],O.at[1]+O.top,O.at[2]]),at=zi([O.at[0],O.at[1]+.1,O.at[2]]);return[$[0],$[1],at[0],at[1],$[2]]},hit:As,ask:Qe,spin(U){h.spinTo=h.spin=U,Qe()},nudge(){if(a||h.mode)return;let U=h.now;h.sv=0,h.spinTo=.17,h.nud=1,setTimeout(()=>{h.nud&&!h.mode&&(h.spinTo=0,Qe()),h.nud=0},900),Qe()},at(U){let O=Math.max(1,Math.round(U/.02));for(let $=0;$<O;$++)bs(U/O)},shot(){h.shadowIn=1,ws()},info:()=>({all:Math.round(h.tris),drawn:u.info.render.triangles,calls:u.info.render.calls,corners:W.attributes.position.count,city:B.i.length/3,moving:v.g.i.length/3,people:J.list.length,person:J.g.index.count/3,parts:v.n}),dispose(){h.dead=!0,cancelAnimationFrame(h.raf),S.forEach(U=>U()),u.dispose()}},S=[],G=(U,O,$,at)=>{U.addEventListener(O,$,at),S.push(()=>U.removeEventListener(O,$,at))},Q=null,tt=n.parentElement||n;n.style.touchAction="pan-y";let et=U=>{let O=n.getBoundingClientRect();return[U.clientX-O.left,U.clientY-O.top]};G(tt,"pointerdown",U=>{if(!U.isPrimary||U.target.closest(".tools,.whole,.flat"))return;let[O,$]=et(U);r?.(),h.nud=0,Q={x:O,y:$,s:h.spinTo,m:0,lx:O,lt:U.timeStamp,on:U.target===n},h.sv=0,h.drag=1,Qe()}),G(tt,"pointermove",U=>{let[O,$]=et(U);if(Q){if(Q.m=Math.max(Q.m,Math.abs(O-Q.x),Math.abs($-Q.y)),Q.m>7){if(!Q.cap){Q.cap=1;try{n.setPointerCapture(U.pointerId)}catch{}}let at=U.timeStamp-Q.lt;at>0&&(h.sv=h.sv*.6-(O-Q.lx)/yt*2/at*1e3*.4),Q.lx=O,Q.lt=U.timeStamp,h.spinTo=_i(Q.s-(O-Q.x)/yt*2),Qe()}}else U.pointerType==="mouse"&&n.classList.toggle("point",!!As(O,$))});let Pt=U=>{if(h.drag=null,Q&&Q.on&&U.type==="pointerup"&&Q.m<9){h.sv=0;let O=As(...et(U));O&&O!==h.mode&&t?.(O)}Q&&U.timeStamp-Q.lt>90&&(h.sv=0),Q=null,Qe()};G(tt,"pointerup",Pt),G(tt,"pointercancel",Pt),G(tt,"pointerleave",U=>{Q&&!Q.cap&&Pt(U)});let Ut=new IntersectionObserver(([U])=>{h.seen=U.isIntersecting,h.vis=h.seen&&!document.hidden,h.last=0,h.vis&&Qe()});p||Ut.observe(n),S.push(()=>Ut.disconnect()),G(document,"visibilitychange",()=>{h.vis=!document.hidden&&h.seen!==!1,h.last=0,h.vis&&Qe()}),G(n,"webglcontextlost",U=>{U.preventDefault(),i?.()}),await I();let Lt=performance.now();return ze(),h.bake=performance.now()-Lt,Object.assign(mt,Ct(1)),gi(1/60),u.compileAsync&&!p&&await u.compileAsync(d,g).catch(()=>{}),br}export{we as PLACES,iy as map};
