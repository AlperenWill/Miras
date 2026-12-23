/* Miras. — ziyaretçiler (scripts/insan-paket.mjs ile üretilir) */
var MIRAS_KOK=new URL("..",document.currentScript.src).href;
"use strict";(()=>{var Xi="169";var Je=0,Bn=1,Pe=2;var Ha=1;var Va=100;var Ga=204,Wa=205;var Xa=0,Ya=1,qa=2,ki=3,Ka=4,Za=5,$a=6,Ja=7,Ac=0;var Do=300;var ja=1e3,ci=1001,Qa=1002,to=1003;var Tc=1006;var Rc=1008;var Cc=1009;var Pc=1014,Li=1015,No=1016;var Ln=1023;var Ic=1028,kc=1029;var Di=2300,hs=2301,Br=2302,eo=2400,no=2401,io=2402;var Lc=3200,Uo=3201;var Dc=0;var Fo="",Ct="srgb",Us="srgb-linear",Nc="display-p3",Bo="display-p3-linear",fs="linear",ro="srgb",so="rec709",ao="p3";var Ue=7680;var oo=519;var ds=35044,Fs=35048;var Ee=2e3,ps=2001,je=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let i=this._listeners[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,s=i.length;r<s;r++)i[r].call(this,t);t.target=null}}},ht=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Mp=Math.PI/180,Sp=180/Math.PI;function ce(){let a=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ht[a&255]+ht[a>>8&255]+ht[a>>16&255]+ht[a>>24&255]+"-"+ht[t&255]+ht[t>>8&255]+"-"+ht[t>>16&15|64]+ht[t>>24&255]+"-"+ht[e&63|128]+ht[e>>8&255]+"-"+ht[e>>16&255]+ht[e>>24&255]+ht[n&255]+ht[n>>8&255]+ht[n>>16&255]+ht[n>>24&255]).toLowerCase()}function pt(a,t,e){return Math.max(t,Math.min(e,a))}function Uc(a,t){return(a%t+t)%t}function Or(a,t,e){return(1-e)*a+e*t}function Vt(a,t){switch(t.constructor){case Float32Array:return a;case Uint32Array:return a/4294967295;case Uint16Array:return a/65535;case Uint8Array:return a/255;case Int32Array:return Math.max(a/2147483647,-1);case Int16Array:return Math.max(a/32767,-1);case Int8Array:return Math.max(a/127,-1);default:throw new Error("Invalid component type.")}}function V(a,t){switch(t.constructor){case Float32Array:return a;case Uint32Array:return Math.round(a*4294967295);case Uint16Array:return Math.round(a*65535);case Uint8Array:return Math.round(a*255);case Int32Array:return Math.round(a*2147483647);case Int16Array:return Math.round(a*32767);case Int8Array:return Math.round(a*127);default:throw new Error("Invalid component type.")}}var W=class a{constructor(t=0,e=0){a.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(pt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,s=this.y-t.y;return this.x=r*n-s*i+t.x,this.y=r*i+s*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},N=class a{constructor(t,e,n,i,r,s,l,o,c){a.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,s,l,o,c)}set(t,e,n,i,r,s,l,o,c){let u=this.elements;return u[0]=t,u[1]=i,u[2]=l,u[3]=e,u[4]=r,u[5]=o,u[6]=n,u[7]=s,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,s=n[0],l=n[3],o=n[6],c=n[1],u=n[4],f=n[7],h=n[2],d=n[5],p=n[8],g=i[0],m=i[3],y=i[6],x=i[1],_=i[4],b=i[7],M=i[2],S=i[5],E=i[8];return r[0]=s*g+l*x+o*M,r[3]=s*m+l*_+o*S,r[6]=s*y+l*b+o*E,r[1]=c*g+u*x+f*M,r[4]=c*m+u*_+f*S,r[7]=c*y+u*b+f*E,r[2]=h*g+d*x+p*M,r[5]=h*m+d*_+p*S,r[8]=h*y+d*b+p*E,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],s=t[4],l=t[5],o=t[6],c=t[7],u=t[8];return e*s*u-e*l*c-n*r*u+n*l*o+i*r*c-i*s*o}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],s=t[4],l=t[5],o=t[6],c=t[7],u=t[8],f=u*s-l*c,h=l*o-u*r,d=c*r-s*o,p=e*f+n*h+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/p;return t[0]=f*g,t[1]=(i*c-u*n)*g,t[2]=(l*n-i*s)*g,t[3]=h*g,t[4]=(u*e-i*o)*g,t[5]=(i*r-l*e)*g,t[6]=d*g,t[7]=(n*o-c*e)*g,t[8]=(s*e-n*r)*g,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,s,l){let o=Math.cos(r),c=Math.sin(r);return this.set(n*o,n*c,-n*(o*s+c*l)+s+t,-i*c,i*o,-i*(-c*s+o*l)+l+e,0,0,1),this}scale(t,e){return this.premultiply(zr.makeScale(t,e)),this}rotate(t){return this.premultiply(zr.makeRotation(-t)),this}translate(t,e){return this.premultiply(zr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},zr=new N;function Fc(a){for(let t=a.length-1;t>=0;--t)if(a[t]>=65535)return!0;return!1}function ms(a){return document.createElementNS("http://www.w3.org/1999/xhtml",a)}var lo=new N().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),co=new N().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),wn={[Us]:{transfer:fs,primaries:so,luminanceCoefficients:[.2126,.7152,.0722],toReference:a=>a,fromReference:a=>a},[Ct]:{transfer:ro,primaries:so,luminanceCoefficients:[.2126,.7152,.0722],toReference:a=>a.convertSRGBToLinear(),fromReference:a=>a.convertLinearToSRGB()},[Bo]:{transfer:fs,primaries:ao,luminanceCoefficients:[.2289,.6917,.0793],toReference:a=>a.applyMatrix3(co),fromReference:a=>a.applyMatrix3(lo)},[Nc]:{transfer:ro,primaries:ao,luminanceCoefficients:[.2289,.6917,.0793],toReference:a=>a.convertSRGBToLinear().applyMatrix3(co),fromReference:a=>a.applyMatrix3(lo).convertLinearToSRGB()}},Bc=new Set([Us,Bo]),Rt={enabled:!0,_workingColorSpace:Us,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(a){if(!Bc.has(a))throw new Error(`Unsupported working color space, "${a}".`);this._workingColorSpace=a},convert:function(a,t,e){if(this.enabled===!1||t===e||!t||!e)return a;let n=wn[t].toReference,i=wn[e].fromReference;return i(n(a))},fromWorkingColorSpace:function(a,t){return this.convert(a,this._workingColorSpace,t)},toWorkingColorSpace:function(a,t){return this.convert(a,t,this._workingColorSpace)},getPrimaries:function(a){return wn[a].primaries},getTransfer:function(a){return a===Fo?fs:wn[a].transfer},getLuminanceCoefficients:function(a,t=this._workingColorSpace){return a.fromArray(wn[t].luminanceCoefficients)}};function Ze(a){return a<.04045?a*.0773993808:Math.pow(a*.9478672986+.0521327014,2.4)}function Hr(a){return a<.0031308?a*12.92:1.055*Math.pow(a,.41666)-.055}var Fe,gs=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Fe===void 0&&(Fe=ms("canvas")),Fe.width=t.width,Fe.height=t.height;let n=Fe.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Fe}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ms("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let s=0;s<r.length;s++)r[s]=Ze(r[s]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ze(e[n]/255)*255):e[n]=Ze(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Oc=0,xs=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Oc++}),this.uuid=ce(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let s=0,l=i.length;s<l;s++)i[s].isDataTexture?r.push(Vr(i[s].image)):r.push(Vr(i[s]))}else r=Vr(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function Vr(a){return typeof HTMLImageElement<"u"&&a instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&a instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&a instanceof ImageBitmap?gs.getDataURL(a):a.data?{data:Array.from(a.data),width:a.width,height:a.height,type:a.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var zc=0,Et=class a extends je{constructor(t=a.DEFAULT_IMAGE,e=a.DEFAULT_MAPPING,n=ci,i=ci,r=Tc,s=Rc,l=Ln,o=Cc,c=a.DEFAULT_ANISOTROPY,u=Fo){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:zc++}),this.uuid=ce(),this.name="",this.source=new xs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=s,this.anisotropy=c,this.format=l,this.internalFormat=null,this.type=o,this.offset=new W(0,0),this.repeat=new W(1,1),this.center=new W(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new N,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Do)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ja:t.x=t.x-Math.floor(t.x);break;case ci:t.x=t.x<0?0:1;break;case Qa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ja:t.y=t.y-Math.floor(t.y);break;case ci:t.y=t.y<0?0:1;break;case Qa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Et.DEFAULT_IMAGE=null;Et.DEFAULT_MAPPING=Do;Et.DEFAULT_ANISOTROPY=1;var Qe=class a{constructor(t=0,e=0,n=0,i=1){a.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i+s[12]*r,this.y=s[1]*e+s[5]*n+s[9]*i+s[13]*r,this.z=s[2]*e+s[6]*n+s[10]*i+s[14]*r,this.w=s[3]*e+s[7]*n+s[11]*i+s[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,o=t.elements,c=o[0],u=o[4],f=o[8],h=o[1],d=o[5],p=o[9],g=o[2],m=o[6],y=o[10];if(Math.abs(u-h)<.01&&Math.abs(f-g)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+h)<.1&&Math.abs(f+g)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+y-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,b=(d+1)/2,M=(y+1)/2,S=(u+h)/4,E=(f+g)/4,w=(p+m)/4;return _>b&&_>M?_<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(_),i=S/n,r=E/n):b>M?b<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(b),n=S/i,r=w/i):M<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(M),n=E/r,i=w/r),this.set(n,i,r,e),this}let x=Math.sqrt((m-p)*(m-p)+(f-g)*(f-g)+(h-u)*(h-u));return Math.abs(x)<.001&&(x=1),this.x=(m-p)/x,this.y=(f-g)/x,this.z=(h-u)/x,this.w=Math.acos((c+d+y-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var et=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,s,l){let o=n[i+0],c=n[i+1],u=n[i+2],f=n[i+3],h=r[s+0],d=r[s+1],p=r[s+2],g=r[s+3];if(l===0){t[e+0]=o,t[e+1]=c,t[e+2]=u,t[e+3]=f;return}if(l===1){t[e+0]=h,t[e+1]=d,t[e+2]=p,t[e+3]=g;return}if(f!==g||o!==h||c!==d||u!==p){let m=1-l,y=o*h+c*d+u*p+f*g,x=y>=0?1:-1,_=1-y*y;if(_>Number.EPSILON){let M=Math.sqrt(_),S=Math.atan2(M,y*x);m=Math.sin(m*S)/M,l=Math.sin(l*S)/M}let b=l*x;if(o=o*m+h*b,c=c*m+d*b,u=u*m+p*b,f=f*m+g*b,m===1-l){let M=1/Math.sqrt(o*o+c*c+u*u+f*f);o*=M,c*=M,u*=M,f*=M}}t[e]=o,t[e+1]=c,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,i,r,s){let l=n[i],o=n[i+1],c=n[i+2],u=n[i+3],f=r[s],h=r[s+1],d=r[s+2],p=r[s+3];return t[e]=l*p+u*f+o*d-c*h,t[e+1]=o*p+u*h+c*f-l*d,t[e+2]=c*p+u*d+l*h-o*f,t[e+3]=u*p-l*f-o*h-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,s=t._order,l=Math.cos,o=Math.sin,c=l(n/2),u=l(i/2),f=l(r/2),h=o(n/2),d=o(i/2),p=o(r/2);switch(s){case"XYZ":this._x=h*u*f+c*d*p,this._y=c*d*f-h*u*p,this._z=c*u*p+h*d*f,this._w=c*u*f-h*d*p;break;case"YXZ":this._x=h*u*f+c*d*p,this._y=c*d*f-h*u*p,this._z=c*u*p-h*d*f,this._w=c*u*f+h*d*p;break;case"ZXY":this._x=h*u*f-c*d*p,this._y=c*d*f+h*u*p,this._z=c*u*p+h*d*f,this._w=c*u*f-h*d*p;break;case"ZYX":this._x=h*u*f-c*d*p,this._y=c*d*f+h*u*p,this._z=c*u*p-h*d*f,this._w=c*u*f+h*d*p;break;case"YZX":this._x=h*u*f+c*d*p,this._y=c*d*f+h*u*p,this._z=c*u*p-h*d*f,this._w=c*u*f-h*d*p;break;case"XZY":this._x=h*u*f-c*d*p,this._y=c*d*f-h*u*p,this._z=c*u*p+h*d*f,this._w=c*u*f+h*d*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+s)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],s=e[1],l=e[5],o=e[9],c=e[2],u=e[6],f=e[10],h=n+l+f;if(h>0){let d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(u-o)*d,this._y=(r-c)*d,this._z=(s-i)*d}else if(n>l&&n>f){let d=2*Math.sqrt(1+n-l-f);this._w=(u-o)/d,this._x=.25*d,this._y=(i+s)/d,this._z=(r+c)/d}else if(l>f){let d=2*Math.sqrt(1+l-n-f);this._w=(r-c)/d,this._x=(i+s)/d,this._y=.25*d,this._z=(o+u)/d}else{let d=2*Math.sqrt(1+f-n-l);this._w=(s-i)/d,this._x=(r+c)/d,this._y=(o+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(pt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,s=t._w,l=e._x,o=e._y,c=e._z,u=e._w;return this._x=n*u+s*l+i*c-r*o,this._y=i*u+s*o+r*l-n*c,this._z=r*u+s*c+n*o-i*l,this._w=s*u-n*l-i*o-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,r=this._z,s=this._w,l=s*t._w+n*t._x+i*t._y+r*t._z;if(l<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,l=-l):this.copy(t),l>=1)return this._w=s,this._x=n,this._y=i,this._z=r,this;let o=1-l*l;if(o<=Number.EPSILON){let d=1-e;return this._w=d*s+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let c=Math.sqrt(o),u=Math.atan2(c,l),f=Math.sin((1-e)*u)/c,h=Math.sin(e*u)/c;return this._w=s*f+this._w*h,this._x=n*f+this._x*h,this._y=i*f+this._y*h,this._z=r*f+this._z*h,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},v=class a{constructor(t=0,e=0,n=0){a.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(uo.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(uo.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,s=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*s,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*s,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*s,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,s=t.y,l=t.z,o=t.w,c=2*(s*i-l*n),u=2*(l*e-r*i),f=2*(r*n-s*e);return this.x=e+o*c+s*f-l*u,this.y=n+o*u+l*c-r*f,this.z=i+o*f+r*u-s*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,s=e.x,l=e.y,o=e.z;return this.x=i*o-r*l,this.y=r*s-n*o,this.z=n*l-i*s,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Gr.copy(this).projectOnVector(t),this.sub(Gr)}reflect(t){return this.sub(Gr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(pt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Gr=new v,uo=new et,H=class{constructor(t=new v(1/0,1/0,1/0),e=new v(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ut.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ut.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Ut.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let s=0,l=r.count;s<l;s++)t.isMesh===!0?t.getVertexPosition(s,Ut):Ut.fromBufferAttribute(r,s),Ut.applyMatrix4(t.matrixWorld),this.expandByPoint(Ut);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ui.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ui.copy(n.boundingBox)),ui.applyMatrix4(t.matrixWorld),this.union(ui)}let i=t.children;for(let r=0,s=i.length;r<s;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ut),Ut.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(An),hi.subVectors(this.max,An),Be.subVectors(t.a,An),Oe.subVectors(t.b,An),ze.subVectors(t.c,An),ie.subVectors(Oe,Be),re.subVectors(ze,Oe),ye.subVectors(Be,ze);let e=[0,-ie.z,ie.y,0,-re.z,re.y,0,-ye.z,ye.y,ie.z,0,-ie.x,re.z,0,-re.x,ye.z,0,-ye.x,-ie.y,ie.x,0,-re.y,re.x,0,-ye.y,ye.x,0];return!Wr(e,Be,Oe,ze,hi)||(e=[1,0,0,0,1,0,0,0,1],!Wr(e,Be,Oe,ze,hi))?!1:(fi.crossVectors(ie,re),e=[fi.x,fi.y,fi.z],Wr(e,Be,Oe,ze,hi))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ut).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ut).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(qt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),qt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),qt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),qt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),qt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),qt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),qt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),qt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(qt),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},qt=[new v,new v,new v,new v,new v,new v,new v,new v],Ut=new v,ui=new H,Be=new v,Oe=new v,ze=new v,ie=new v,re=new v,ye=new v,An=new v,hi=new v,fi=new v,_e=new v;function Wr(a,t,e,n,i){for(let r=0,s=a.length-3;r<=s;r+=3){_e.fromArray(a,r);let l=i.x*Math.abs(_e.x)+i.y*Math.abs(_e.y)+i.z*Math.abs(_e.z),o=t.dot(_e),c=e.dot(_e),u=n.dot(_e);if(Math.max(-Math.max(o,c,u),Math.min(o,c,u))>l)return!1}return!0}var Hc=new H,Tn=new v,Xr=new v,j=class{constructor(t=new v,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Hc.setFromPoints(t).getCenter(n);let i=0;for(let r=0,s=t.length;r<s;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Tn.subVectors(t,this.center);let e=Tn.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Tn,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Xr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Tn.copy(t.center).add(Xr)),this.expandByPoint(Tn.copy(t.center).sub(Xr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Kt=new v,Yr=new v,di=new v,se=new v,qr=new v,pi=new v,Kr=new v,tn=class{constructor(t=new v,e=new v(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Kt)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Kt.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Kt.copy(this.origin).addScaledVector(this.direction,e),Kt.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Yr.copy(t).add(e).multiplyScalar(.5),di.copy(e).sub(t).normalize(),se.copy(this.origin).sub(Yr);let r=t.distanceTo(e)*.5,s=-this.direction.dot(di),l=se.dot(this.direction),o=-se.dot(di),c=se.lengthSq(),u=Math.abs(1-s*s),f,h,d,p;if(u>0)if(f=s*o-l,h=s*l-o,p=r*u,f>=0)if(h>=-p)if(h<=p){let g=1/u;f*=g,h*=g,d=f*(f+s*h+2*l)+h*(s*f+h+2*o)+c}else h=r,f=Math.max(0,-(s*h+l)),d=-f*f+h*(h+2*o)+c;else h=-r,f=Math.max(0,-(s*h+l)),d=-f*f+h*(h+2*o)+c;else h<=-p?(f=Math.max(0,-(-s*r+l)),h=f>0?-r:Math.min(Math.max(-r,-o),r),d=-f*f+h*(h+2*o)+c):h<=p?(f=0,h=Math.min(Math.max(-r,-o),r),d=h*(h+2*o)+c):(f=Math.max(0,-(s*r+l)),h=f>0?r:Math.min(Math.max(-r,-o),r),d=-f*f+h*(h+2*o)+c);else h=s>0?-r:r,f=Math.max(0,-(s*h+l)),d=-f*f+h*(h+2*o)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),i&&i.copy(Yr).addScaledVector(di,h),d}intersectSphere(t,e){Kt.subVectors(t.center,this.origin);let n=Kt.dot(this.direction),i=Kt.dot(Kt)-n*n,r=t.radius*t.radius;if(i>r)return null;let s=Math.sqrt(r-i),l=n-s,o=n+s;return o<0?null:l<0?this.at(o,e):this.at(l,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,s,l,o,c=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,h=this.origin;return c>=0?(n=(t.min.x-h.x)*c,i=(t.max.x-h.x)*c):(n=(t.max.x-h.x)*c,i=(t.min.x-h.x)*c),u>=0?(r=(t.min.y-h.y)*u,s=(t.max.y-h.y)*u):(r=(t.max.y-h.y)*u,s=(t.min.y-h.y)*u),n>s||r>i||((r>n||isNaN(n))&&(n=r),(s<i||isNaN(i))&&(i=s),f>=0?(l=(t.min.z-h.z)*f,o=(t.max.z-h.z)*f):(l=(t.max.z-h.z)*f,o=(t.min.z-h.z)*f),n>o||l>i)||((l>n||n!==n)&&(n=l),(o<i||i!==i)&&(i=o),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Kt)!==null}intersectTriangle(t,e,n,i,r){qr.subVectors(e,t),pi.subVectors(n,t),Kr.crossVectors(qr,pi);let s=this.direction.dot(Kr),l;if(s>0){if(i)return null;l=1}else if(s<0)l=-1,s=-s;else return null;se.subVectors(this.origin,t);let o=l*this.direction.dot(pi.crossVectors(se,pi));if(o<0)return null;let c=l*this.direction.dot(qr.cross(se));if(c<0||o+c>s)return null;let u=-l*se.dot(Kr);return u<0?null:this.at(u/s,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},D=class a{constructor(t,e,n,i,r,s,l,o,c,u,f,h,d,p,g,m){a.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,s,l,o,c,u,f,h,d,p,g,m)}set(t,e,n,i,r,s,l,o,c,u,f,h,d,p,g,m){let y=this.elements;return y[0]=t,y[4]=e,y[8]=n,y[12]=i,y[1]=r,y[5]=s,y[9]=l,y[13]=o,y[2]=c,y[6]=u,y[10]=f,y[14]=h,y[3]=d,y[7]=p,y[11]=g,y[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new a().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/He.setFromMatrixColumn(t,0).length(),r=1/He.setFromMatrixColumn(t,1).length(),s=1/He.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*s,e[9]=n[9]*s,e[10]=n[10]*s,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,s=Math.cos(n),l=Math.sin(n),o=Math.cos(i),c=Math.sin(i),u=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let h=s*u,d=s*f,p=l*u,g=l*f;e[0]=o*u,e[4]=-o*f,e[8]=c,e[1]=d+p*c,e[5]=h-g*c,e[9]=-l*o,e[2]=g-h*c,e[6]=p+d*c,e[10]=s*o}else if(t.order==="YXZ"){let h=o*u,d=o*f,p=c*u,g=c*f;e[0]=h+g*l,e[4]=p*l-d,e[8]=s*c,e[1]=s*f,e[5]=s*u,e[9]=-l,e[2]=d*l-p,e[6]=g+h*l,e[10]=s*o}else if(t.order==="ZXY"){let h=o*u,d=o*f,p=c*u,g=c*f;e[0]=h-g*l,e[4]=-s*f,e[8]=p+d*l,e[1]=d+p*l,e[5]=s*u,e[9]=g-h*l,e[2]=-s*c,e[6]=l,e[10]=s*o}else if(t.order==="ZYX"){let h=s*u,d=s*f,p=l*u,g=l*f;e[0]=o*u,e[4]=p*c-d,e[8]=h*c+g,e[1]=o*f,e[5]=g*c+h,e[9]=d*c-p,e[2]=-c,e[6]=l*o,e[10]=s*o}else if(t.order==="YZX"){let h=s*o,d=s*c,p=l*o,g=l*c;e[0]=o*u,e[4]=g-h*f,e[8]=p*f+d,e[1]=f,e[5]=s*u,e[9]=-l*u,e[2]=-c*u,e[6]=d*f+p,e[10]=h-g*f}else if(t.order==="XZY"){let h=s*o,d=s*c,p=l*o,g=l*c;e[0]=o*u,e[4]=-f,e[8]=c*u,e[1]=h*f+g,e[5]=s*u,e[9]=d*f-p,e[2]=p*f-d,e[6]=l*u,e[10]=g*f+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Vc,t,Gc)}lookAt(t,e,n){let i=this.elements;return Mt.subVectors(t,e),Mt.lengthSq()===0&&(Mt.z=1),Mt.normalize(),ae.crossVectors(n,Mt),ae.lengthSq()===0&&(Math.abs(n.z)===1?Mt.x+=1e-4:Mt.z+=1e-4,Mt.normalize(),ae.crossVectors(n,Mt)),ae.normalize(),mi.crossVectors(Mt,ae),i[0]=ae.x,i[4]=mi.x,i[8]=Mt.x,i[1]=ae.y,i[5]=mi.y,i[9]=Mt.y,i[2]=ae.z,i[6]=mi.z,i[10]=Mt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,s=n[0],l=n[4],o=n[8],c=n[12],u=n[1],f=n[5],h=n[9],d=n[13],p=n[2],g=n[6],m=n[10],y=n[14],x=n[3],_=n[7],b=n[11],M=n[15],S=i[0],E=i[4],w=i[8],A=i[12],R=i[1],P=i[5],T=i[9],C=i[13],I=i[2],L=i[6],U=i[10],Z=i[14],ot=i[3],it=i[7],ge=i[11],xe=i[15];return r[0]=s*S+l*R+o*I+c*ot,r[4]=s*E+l*P+o*L+c*it,r[8]=s*w+l*T+o*U+c*ge,r[12]=s*A+l*C+o*Z+c*xe,r[1]=u*S+f*R+h*I+d*ot,r[5]=u*E+f*P+h*L+d*it,r[9]=u*w+f*T+h*U+d*ge,r[13]=u*A+f*C+h*Z+d*xe,r[2]=p*S+g*R+m*I+y*ot,r[6]=p*E+g*P+m*L+y*it,r[10]=p*w+g*T+m*U+y*ge,r[14]=p*A+g*C+m*Z+y*xe,r[3]=x*S+_*R+b*I+M*ot,r[7]=x*E+_*P+b*L+M*it,r[11]=x*w+_*T+b*U+M*ge,r[15]=x*A+_*C+b*Z+M*xe,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],s=t[1],l=t[5],o=t[9],c=t[13],u=t[2],f=t[6],h=t[10],d=t[14],p=t[3],g=t[7],m=t[11],y=t[15];return p*(+r*o*f-i*c*f-r*l*h+n*c*h+i*l*d-n*o*d)+g*(+e*o*d-e*c*h+r*s*h-i*s*d+i*c*u-r*o*u)+m*(+e*c*f-e*l*d-r*s*f+n*s*d+r*l*u-n*c*u)+y*(-i*l*u-e*o*f+e*l*h+i*s*f-n*s*h+n*o*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],s=t[4],l=t[5],o=t[6],c=t[7],u=t[8],f=t[9],h=t[10],d=t[11],p=t[12],g=t[13],m=t[14],y=t[15],x=f*m*c-g*h*c+g*o*d-l*m*d-f*o*y+l*h*y,_=p*h*c-u*m*c-p*o*d+s*m*d+u*o*y-s*h*y,b=u*g*c-p*f*c+p*l*d-s*g*d-u*l*y+s*f*y,M=p*f*o-u*g*o-p*l*h+s*g*h+u*l*m-s*f*m,S=e*x+n*_+i*b+r*M;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/S;return t[0]=x*E,t[1]=(g*h*r-f*m*r-g*i*d+n*m*d+f*i*y-n*h*y)*E,t[2]=(l*m*r-g*o*r+g*i*c-n*m*c-l*i*y+n*o*y)*E,t[3]=(f*o*r-l*h*r-f*i*c+n*h*c+l*i*d-n*o*d)*E,t[4]=_*E,t[5]=(u*m*r-p*h*r+p*i*d-e*m*d-u*i*y+e*h*y)*E,t[6]=(p*o*r-s*m*r-p*i*c+e*m*c+s*i*y-e*o*y)*E,t[7]=(s*h*r-u*o*r+u*i*c-e*h*c-s*i*d+e*o*d)*E,t[8]=b*E,t[9]=(p*f*r-u*g*r-p*n*d+e*g*d+u*n*y-e*f*y)*E,t[10]=(s*g*r-p*l*r+p*n*c-e*g*c-s*n*y+e*l*y)*E,t[11]=(u*l*r-s*f*r-u*n*c+e*f*c+s*n*d-e*l*d)*E,t[12]=M*E,t[13]=(u*g*i-p*f*i+p*n*h-e*g*h-u*n*m+e*f*m)*E,t[14]=(p*l*i-s*g*i-p*n*o+e*g*o+s*n*m-e*l*m)*E,t[15]=(s*f*i-u*l*i+u*n*o-e*f*o-s*n*h+e*l*h)*E,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,s=t.x,l=t.y,o=t.z,c=r*s,u=r*l;return this.set(c*s+n,c*l-i*o,c*o+i*l,0,c*l+i*o,u*l+n,u*o-i*s,0,c*o-i*l,u*o+i*s,r*o*o+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,s){return this.set(1,n,r,0,t,1,s,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,s=e._y,l=e._z,o=e._w,c=r+r,u=s+s,f=l+l,h=r*c,d=r*u,p=r*f,g=s*u,m=s*f,y=l*f,x=o*c,_=o*u,b=o*f,M=n.x,S=n.y,E=n.z;return i[0]=(1-(g+y))*M,i[1]=(d+b)*M,i[2]=(p-_)*M,i[3]=0,i[4]=(d-b)*S,i[5]=(1-(h+y))*S,i[6]=(m+x)*S,i[7]=0,i[8]=(p+_)*E,i[9]=(m-x)*E,i[10]=(1-(h+g))*E,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,r=He.set(i[0],i[1],i[2]).length(),s=He.set(i[4],i[5],i[6]).length(),l=He.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],Ft.copy(this);let c=1/r,u=1/s,f=1/l;return Ft.elements[0]*=c,Ft.elements[1]*=c,Ft.elements[2]*=c,Ft.elements[4]*=u,Ft.elements[5]*=u,Ft.elements[6]*=u,Ft.elements[8]*=f,Ft.elements[9]*=f,Ft.elements[10]*=f,e.setFromRotationMatrix(Ft),n.x=r,n.y=s,n.z=l,this}makePerspective(t,e,n,i,r,s,l=Ee){let o=this.elements,c=2*r/(e-t),u=2*r/(n-i),f=(e+t)/(e-t),h=(n+i)/(n-i),d,p;if(l===Ee)d=-(s+r)/(s-r),p=-2*s*r/(s-r);else if(l===ps)d=-s/(s-r),p=-s*r/(s-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return o[0]=c,o[4]=0,o[8]=f,o[12]=0,o[1]=0,o[5]=u,o[9]=h,o[13]=0,o[2]=0,o[6]=0,o[10]=d,o[14]=p,o[3]=0,o[7]=0,o[11]=-1,o[15]=0,this}makeOrthographic(t,e,n,i,r,s,l=Ee){let o=this.elements,c=1/(e-t),u=1/(n-i),f=1/(s-r),h=(e+t)*c,d=(n+i)*u,p,g;if(l===Ee)p=(s+r)*f,g=-2*f;else if(l===ps)p=r*f,g=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return o[0]=2*c,o[4]=0,o[8]=0,o[12]=-h,o[1]=0,o[5]=2*u,o[9]=0,o[13]=-d,o[2]=0,o[6]=0,o[10]=g,o[14]=-p,o[3]=0,o[7]=0,o[11]=0,o[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},He=new v,Ft=new D,Vc=new v(0,0,0),Gc=new v(1,1,1),ae=new v,mi=new v,Mt=new v,ho=new D,fo=new et,en=class a{constructor(t=0,e=0,n=0,i=a.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],s=i[4],l=i[8],o=i[1],c=i[5],u=i[9],f=i[2],h=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(pt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-s,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-pt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(l,d),this._z=Math.atan2(o,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(pt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-s,c)):(this._y=0,this._z=Math.atan2(o,r));break;case"ZYX":this._y=Math.asin(-pt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,d),this._z=Math.atan2(o,r)):(this._x=0,this._z=Math.atan2(-s,c));break;case"YZX":this._z=Math.asin(pt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(l,d));break;case"XZY":this._z=Math.asin(-pt(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(l,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return ho.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ho,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return fo.setFromEuler(this),this.setFromQuaternion(fo,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};en.DEFAULT_ORDER="XYZ";var Ni=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Wc=0,po=new v,Ve=new et,Zt=new D,gi=new v,Rn=new v,Xc=new v,Yc=new et,mo=new v(1,0,0),go=new v(0,1,0),xo=new v(0,0,1),yo={type:"added"},qc={type:"removed"},Ge={type:"childadded",child:null},Zr={type:"childremoved",child:null},lt=class a extends je{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Wc++}),this.uuid=ce(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=a.DEFAULT_UP.clone();let t=new v,e=new en,n=new et,i=new v(1,1,1);function r(){n.setFromEuler(e,!1)}function s(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(s),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new D},normalMatrix:{value:new N}}),this.matrix=new D,this.matrixWorld=new D,this.matrixAutoUpdate=a.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=a.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ni,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ve.setFromAxisAngle(t,e),this.quaternion.multiply(Ve),this}rotateOnWorldAxis(t,e){return Ve.setFromAxisAngle(t,e),this.quaternion.premultiply(Ve),this}rotateX(t){return this.rotateOnAxis(mo,t)}rotateY(t){return this.rotateOnAxis(go,t)}rotateZ(t){return this.rotateOnAxis(xo,t)}translateOnAxis(t,e){return po.copy(t).applyQuaternion(this.quaternion),this.position.add(po.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(mo,t)}translateY(t){return this.translateOnAxis(go,t)}translateZ(t){return this.translateOnAxis(xo,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Zt.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?gi.copy(t):gi.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Rn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Zt.lookAt(Rn,gi,this.up):Zt.lookAt(gi,Rn,this.up),this.quaternion.setFromRotationMatrix(Zt),i&&(Zt.extractRotation(i.matrixWorld),Ve.setFromRotationMatrix(Zt),this.quaternion.premultiply(Ve.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(yo),Ge.child=t,this.dispatchEvent(Ge),Ge.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(qc),Zr.child=t,this.dispatchEvent(Zr),Zr.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Zt.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Zt.multiply(t.parent.matrixWorld)),t.applyMatrix4(Zt),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(yo),Ge.child=t,this.dispatchEvent(Ge),Ge.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let s=this.children[n].getObjectByProperty(t,e);if(s!==void 0)return s}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,s=i.length;r<s;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Rn,t,Xc),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Rn,Yc,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let i=this.children;for(let r=0,s=i.length;r<s;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(l=>({boxInitialized:l.boxInitialized,boxMin:l.box.min.toArray(),boxMax:l.box.max.toArray(),sphereInitialized:l.sphereInitialized,sphereRadius:l.sphere.radius,sphereCenter:l.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(l,o){return l[o.uuid]===void 0&&(l[o.uuid]=o.toJSON(t)),o.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){let o=l.shapes;if(Array.isArray(o))for(let c=0,u=o.length;c<u;c++){let f=o[c];r(t.shapes,f)}else r(t.shapes,o)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let l=[];for(let o=0,c=this.material.length;o<c;o++)l.push(r(t.materials,this.material[o]));i.material=l}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let l=0;l<this.children.length;l++)i.children.push(this.children[l].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let l=0;l<this.animations.length;l++){let o=this.animations[l];i.animations.push(r(t.animations,o))}}if(e){let l=s(t.geometries),o=s(t.materials),c=s(t.textures),u=s(t.images),f=s(t.shapes),h=s(t.skeletons),d=s(t.animations),p=s(t.nodes);l.length>0&&(n.geometries=l),o.length>0&&(n.materials=o),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),f.length>0&&(n.shapes=f),h.length>0&&(n.skeletons=h),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function s(l){let o=[];for(let c in l){let u=l[c];delete u.metadata,o.push(u)}return o}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};lt.DEFAULT_UP=new v(0,1,0);lt.DEFAULT_MATRIX_AUTO_UPDATE=!0;lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Bt=new v,$t=new v,$r=new v,Jt=new v,We=new v,Xe=new v,_o=new v,Jr=new v,jr=new v,Qr=new v,ts=new Qe,es=new Qe,ns=new Qe,_t=class a{constructor(t=new v,e=new v,n=new v){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Bt.subVectors(t,e),i.cross(Bt);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){Bt.subVectors(i,e),$t.subVectors(n,e),$r.subVectors(t,e);let s=Bt.dot(Bt),l=Bt.dot($t),o=Bt.dot($r),c=$t.dot($t),u=$t.dot($r),f=s*c-l*l;if(f===0)return r.set(0,0,0),null;let h=1/f,d=(c*o-l*u)*h,p=(s*u-l*o)*h;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Jt)===null?!1:Jt.x>=0&&Jt.y>=0&&Jt.x+Jt.y<=1}static getInterpolation(t,e,n,i,r,s,l,o){return this.getBarycoord(t,e,n,i,Jt)===null?(o.x=0,o.y=0,"z"in o&&(o.z=0),"w"in o&&(o.w=0),null):(o.setScalar(0),o.addScaledVector(r,Jt.x),o.addScaledVector(s,Jt.y),o.addScaledVector(l,Jt.z),o)}static getInterpolatedAttribute(t,e,n,i,r,s){return ts.setScalar(0),es.setScalar(0),ns.setScalar(0),ts.fromBufferAttribute(t,e),es.fromBufferAttribute(t,n),ns.fromBufferAttribute(t,i),s.setScalar(0),s.addScaledVector(ts,r.x),s.addScaledVector(es,r.y),s.addScaledVector(ns,r.z),s}static isFrontFacing(t,e,n,i){return Bt.subVectors(n,e),$t.subVectors(t,e),Bt.cross($t).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Bt.subVectors(this.c,this.b),$t.subVectors(this.a,this.b),Bt.cross($t).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return a.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return a.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return a.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return a.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return a.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,s,l;We.subVectors(i,n),Xe.subVectors(r,n),Jr.subVectors(t,n);let o=We.dot(Jr),c=Xe.dot(Jr);if(o<=0&&c<=0)return e.copy(n);jr.subVectors(t,i);let u=We.dot(jr),f=Xe.dot(jr);if(u>=0&&f<=u)return e.copy(i);let h=o*f-u*c;if(h<=0&&o>=0&&u<=0)return s=o/(o-u),e.copy(n).addScaledVector(We,s);Qr.subVectors(t,r);let d=We.dot(Qr),p=Xe.dot(Qr);if(p>=0&&d<=p)return e.copy(r);let g=d*c-o*p;if(g<=0&&c>=0&&p<=0)return l=c/(c-p),e.copy(n).addScaledVector(Xe,l);let m=u*p-d*f;if(m<=0&&f-u>=0&&d-p>=0)return _o.subVectors(r,i),l=(f-u)/(f-u+(d-p)),e.copy(i).addScaledVector(_o,l);let y=1/(m+g+h);return s=g*y,l=h*y,e.copy(n).addScaledVector(We,s).addScaledVector(Xe,l)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Oo={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},oe={h:0,s:0,l:0},xi={h:0,s:0,l:0};function is(a,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?a+(t-a)*6*e:e<1/2?t:e<2/3?a+(t-a)*6*(2/3-e):a}var G=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ct){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Rt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=Rt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Rt.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=Rt.workingColorSpace){if(t=Uc(t,1),e=pt(e,0,1),n=pt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,s=2*n-r;this.r=is(s,r,t+1/3),this.g=is(s,r,t),this.b=is(s,r,t-1/3)}return Rt.toWorkingColorSpace(this,i),this}setStyle(t,e=Ct){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,s=i[1],l=i[2];switch(s){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],s=r.length;if(s===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(s===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ct){let n=Oo[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ze(t.r),this.g=Ze(t.g),this.b=Ze(t.b),this}copyLinearToSRGB(t){return this.r=Hr(t.r),this.g=Hr(t.g),this.b=Hr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ct){return Rt.fromWorkingColorSpace(ft.copy(this),t),Math.round(pt(ft.r*255,0,255))*65536+Math.round(pt(ft.g*255,0,255))*256+Math.round(pt(ft.b*255,0,255))}getHexString(t=Ct){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Rt.workingColorSpace){Rt.fromWorkingColorSpace(ft.copy(this),e);let n=ft.r,i=ft.g,r=ft.b,s=Math.max(n,i,r),l=Math.min(n,i,r),o,c,u=(l+s)/2;if(l===s)o=0,c=0;else{let f=s-l;switch(c=u<=.5?f/(s+l):f/(2-s-l),s){case n:o=(i-r)/f+(i<r?6:0);break;case i:o=(r-n)/f+2;break;case r:o=(n-i)/f+4;break}o/=6}return t.h=o,t.s=c,t.l=u,t}getRGB(t,e=Rt.workingColorSpace){return Rt.fromWorkingColorSpace(ft.copy(this),e),t.r=ft.r,t.g=ft.g,t.b=ft.b,t}getStyle(t=Ct){Rt.fromWorkingColorSpace(ft.copy(this),t);let e=ft.r,n=ft.g,i=ft.b;return t!==Ct?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(oe),this.setHSL(oe.h+t,oe.s+e,oe.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(oe),t.getHSL(xi);let n=Or(oe.h,xi.h,e),i=Or(oe.s,xi.s,e),r=Or(oe.l,xi.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ft=new G;G.NAMES=Oo;var Kc=0,Dn=class extends je{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Kc++}),this.uuid=ce(),this.name="",this.type="Material",this.blending=Ha,this.side=Je,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ga,this.blendDst=Wa,this.blendEquation=Va,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new G(0,0,0),this.blendAlpha=0,this.depthFunc=ki,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=oo,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ue,this.stencilZFail=Ue,this.stencilZPass=Ue,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ha&&(n.blending=this.blending),this.side!==Je&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ga&&(n.blendSrc=this.blendSrc),this.blendDst!==Wa&&(n.blendDst=this.blendDst),this.blendEquation!==Va&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ki&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==oo&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ue&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ue&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ue&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let s=[];for(let l in r){let o=r[l];delete o.metadata,s.push(o)}return s}if(e){let r=i(t.textures),s=i(t.images);r.length>0&&(n.textures=r),s.length>0&&(n.images=s)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},we=class extends Dn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new G(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new en,this.combine=Ac,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},jt=Zc();function Zc(){let a=new ArrayBuffer(4),t=new Float32Array(a),e=new Uint32Array(a),n=new Uint32Array(512),i=new Uint32Array(512);for(let o=0;o<256;++o){let c=o-127;c<-27?(n[o]=0,n[o|256]=32768,i[o]=24,i[o|256]=24):c<-14?(n[o]=1024>>-c-14,n[o|256]=1024>>-c-14|32768,i[o]=-c-1,i[o|256]=-c-1):c<=15?(n[o]=c+15<<10,n[o|256]=c+15<<10|32768,i[o]=13,i[o|256]=13):c<128?(n[o]=31744,n[o|256]=64512,i[o]=24,i[o|256]=24):(n[o]=31744,n[o|256]=64512,i[o]=13,i[o|256]=13)}let r=new Uint32Array(2048),s=new Uint32Array(64),l=new Uint32Array(64);for(let o=1;o<1024;++o){let c=o<<13,u=0;for(;!(c&8388608);)c<<=1,u-=8388608;c&=-8388609,u+=947912704,r[o]=c|u}for(let o=1024;o<2048;++o)r[o]=939524096+(o-1024<<13);for(let o=1;o<31;++o)s[o]=o<<23;s[31]=1199570944,s[32]=2147483648;for(let o=33;o<63;++o)s[o]=2147483648+(o-32<<23);s[63]=3347054592;for(let o=1;o<64;++o)o!==32&&(l[o]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:s,offsetTable:l}}function $c(a){Math.abs(a)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),a=pt(a,-65504,65504),jt.floatView[0]=a;let t=jt.uint32View[0],e=t>>23&511;return jt.baseTable[e]+((t&8388607)>>jt.shiftTable[e])}function Jc(a){let t=a>>10;return jt.uint32View[0]=jt.mantissaTable[jt.offsetTable[t]+(a&1023)]+jt.exponentTable[t],jt.floatView[0]}var zo={toHalfFloat:$c,fromHalfFloat:Jc},tt=new v,yi=new W,X=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ds,this.updateRanges=[],this.gpuType=Li,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)yi.fromBufferAttribute(this,e),yi.applyMatrix3(t),this.setXY(e,yi.x,yi.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)tt.fromBufferAttribute(this,e),tt.applyMatrix3(t),this.setXYZ(e,tt.x,tt.y,tt.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)tt.fromBufferAttribute(this,e),tt.applyMatrix4(t),this.setXYZ(e,tt.x,tt.y,tt.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)tt.fromBufferAttribute(this,e),tt.applyNormalMatrix(t),this.setXYZ(e,tt.x,tt.y,tt.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)tt.fromBufferAttribute(this,e),tt.transformDirection(t),this.setXYZ(e,tt.x,tt.y,tt.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Vt(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=V(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Vt(e,this.array)),e}setX(t,e){return this.normalized&&(e=V(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Vt(e,this.array)),e}setY(t,e){return this.normalized&&(e=V(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Vt(e,this.array)),e}setZ(t,e){return this.normalized&&(e=V(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Vt(e,this.array)),e}setW(t,e){return this.normalized&&(e=V(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=V(e,this.array),n=V(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=V(e,this.array),n=V(n,this.array),i=V(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=V(e,this.array),n=V(n,this.array),i=V(i,this.array),r=V(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ds&&(t.usage=this.usage),t}};var ys=class extends X{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var _s=class extends X{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var $e=class extends X{constructor(t,e,n){super(new Float32Array(t),e,n)}},jc=0,Tt=new D,rs=new lt,Ye=new v,St=new H,Cn=new H,rt=new v,It=class a extends je{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:jc++}),this.uuid=ce(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Fc(t)?_s:ys)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new N().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Tt.makeRotationFromQuaternion(t),this.applyMatrix4(Tt),this}rotateX(t){return Tt.makeRotationX(t),this.applyMatrix4(Tt),this}rotateY(t){return Tt.makeRotationY(t),this.applyMatrix4(Tt),this}rotateZ(t){return Tt.makeRotationZ(t),this.applyMatrix4(Tt),this}translate(t,e,n){return Tt.makeTranslation(t,e,n),this.applyMatrix4(Tt),this}scale(t,e,n){return Tt.makeScale(t,e,n),this.applyMatrix4(Tt),this}lookAt(t){return rs.lookAt(t),rs.updateMatrix(),this.applyMatrix4(rs.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ye).negate(),this.translate(Ye.x,Ye.y,Ye.z),this}setFromPoints(t){let e=[];for(let n=0,i=t.length;n<i;n++){let r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new $e(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new H);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new v(-1/0,-1/0,-1/0),new v(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];St.setFromBufferAttribute(r),this.morphTargetsRelative?(rt.addVectors(this.boundingBox.min,St.min),this.boundingBox.expandByPoint(rt),rt.addVectors(this.boundingBox.max,St.max),this.boundingBox.expandByPoint(rt)):(this.boundingBox.expandByPoint(St.min),this.boundingBox.expandByPoint(St.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new j);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new v,1/0);return}if(t){let n=this.boundingSphere.center;if(St.setFromBufferAttribute(t),e)for(let r=0,s=e.length;r<s;r++){let l=e[r];Cn.setFromBufferAttribute(l),this.morphTargetsRelative?(rt.addVectors(St.min,Cn.min),St.expandByPoint(rt),rt.addVectors(St.max,Cn.max),St.expandByPoint(rt)):(St.expandByPoint(Cn.min),St.expandByPoint(Cn.max))}St.getCenter(n);let i=0;for(let r=0,s=t.count;r<s;r++)rt.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(rt));if(e)for(let r=0,s=e.length;r<s;r++){let l=e[r],o=this.morphTargetsRelative;for(let c=0,u=l.count;c<u;c++)rt.fromBufferAttribute(l,c),o&&(Ye.fromBufferAttribute(t,c),rt.add(Ye)),i=Math.max(i,n.distanceToSquared(rt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new X(new Float32Array(4*n.count),4));let s=this.getAttribute("tangent"),l=[],o=[];for(let w=0;w<n.count;w++)l[w]=new v,o[w]=new v;let c=new v,u=new v,f=new v,h=new W,d=new W,p=new W,g=new v,m=new v;function y(w,A,R){c.fromBufferAttribute(n,w),u.fromBufferAttribute(n,A),f.fromBufferAttribute(n,R),h.fromBufferAttribute(r,w),d.fromBufferAttribute(r,A),p.fromBufferAttribute(r,R),u.sub(c),f.sub(c),d.sub(h),p.sub(h);let P=1/(d.x*p.y-p.x*d.y);isFinite(P)&&(g.copy(u).multiplyScalar(p.y).addScaledVector(f,-d.y).multiplyScalar(P),m.copy(f).multiplyScalar(d.x).addScaledVector(u,-p.x).multiplyScalar(P),l[w].add(g),l[A].add(g),l[R].add(g),o[w].add(m),o[A].add(m),o[R].add(m))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let w=0,A=x.length;w<A;++w){let R=x[w],P=R.start,T=R.count;for(let C=P,I=P+T;C<I;C+=3)y(t.getX(C+0),t.getX(C+1),t.getX(C+2))}let _=new v,b=new v,M=new v,S=new v;function E(w){M.fromBufferAttribute(i,w),S.copy(M);let A=l[w];_.copy(A),_.sub(M.multiplyScalar(M.dot(A))).normalize(),b.crossVectors(S,A);let P=b.dot(o[w])<0?-1:1;s.setXYZW(w,_.x,_.y,_.z,P)}for(let w=0,A=x.length;w<A;++w){let R=x[w],P=R.start,T=R.count;for(let C=P,I=P+T;C<I;C+=3)E(t.getX(C+0)),E(t.getX(C+1)),E(t.getX(C+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new X(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,d=n.count;h<d;h++)n.setXYZ(h,0,0,0);let i=new v,r=new v,s=new v,l=new v,o=new v,c=new v,u=new v,f=new v;if(t)for(let h=0,d=t.count;h<d;h+=3){let p=t.getX(h+0),g=t.getX(h+1),m=t.getX(h+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,g),s.fromBufferAttribute(e,m),u.subVectors(s,r),f.subVectors(i,r),u.cross(f),l.fromBufferAttribute(n,p),o.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),l.add(u),o.add(u),c.add(u),n.setXYZ(p,l.x,l.y,l.z),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let h=0,d=e.count;h<d;h+=3)i.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),s.fromBufferAttribute(e,h+2),u.subVectors(s,r),f.subVectors(i,r),u.cross(f),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)rt.fromBufferAttribute(t,e),rt.normalize(),t.setXYZ(e,rt.x,rt.y,rt.z)}toNonIndexed(){function t(l,o){let c=l.array,u=l.itemSize,f=l.normalized,h=new c.constructor(o.length*u),d=0,p=0;for(let g=0,m=o.length;g<m;g++){l.isInterleavedBufferAttribute?d=o[g]*l.data.stride+l.offset:d=o[g]*u;for(let y=0;y<u;y++)h[p++]=c[d++]}return new X(h,u,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new a,n=this.index.array,i=this.attributes;for(let l in i){let o=i[l],c=t(o,n);e.setAttribute(l,c)}let r=this.morphAttributes;for(let l in r){let o=[],c=r[l];for(let u=0,f=c.length;u<f;u++){let h=c[u],d=t(h,n);o.push(d)}e.morphAttributes[l]=o}e.morphTargetsRelative=this.morphTargetsRelative;let s=this.groups;for(let l=0,o=s.length;l<o;l++){let c=s[l];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let o=this.parameters;for(let c in o)o[c]!==void 0&&(t[c]=o[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let o in n){let c=n[o];t.data.attributes[o]=c.toJSON(t.data)}let i={},r=!1;for(let o in this.morphAttributes){let c=this.morphAttributes[o],u=[];for(let f=0,h=c.length;f<h;f++){let d=c[f];u.push(d.toJSON(t.data))}u.length>0&&(i[o]=u,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let s=this.groups;s.length>0&&(t.data.groups=JSON.parse(JSON.stringify(s)));let l=this.boundingSphere;return l!==null&&(t.data.boundingSphere={center:l.center.toArray(),radius:l.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let i=t.attributes;for(let c in i){let u=i[c];this.setAttribute(c,u.clone(e))}let r=t.morphAttributes;for(let c in r){let u=[],f=r[c];for(let h=0,d=f.length;h<d;h++)u.push(f[h].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let s=t.groups;for(let c=0,u=s.length;c<u;c++){let f=s[c];this.addGroup(f.start,f.count,f.materialIndex)}let l=t.boundingBox;l!==null&&(this.boundingBox=l.clone());let o=t.boundingSphere;return o!==null&&(this.boundingSphere=o.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},vo=new D,ve=new tn,_i=new j,bo=new v,vi=new v,bi=new v,Mi=new v,ss=new v,Si=new v,Mo=new v,Ei=new v,wt=class extends lt{constructor(t=new It,e=new we){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=i.length;r<s;r++){let l=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,s=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let l=this.morphTargetInfluences;if(r&&l){Si.set(0,0,0);for(let o=0,c=r.length;o<c;o++){let u=l[o],f=r[o];u!==0&&(ss.fromBufferAttribute(f,t),s?Si.addScaledVector(ss,u):Si.addScaledVector(ss.sub(e),u))}e.add(Si)}return e}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),_i.copy(n.boundingSphere),_i.applyMatrix4(r),ve.copy(t.ray).recast(t.near),!(_i.containsPoint(ve.origin)===!1&&(ve.intersectSphere(_i,bo)===null||ve.origin.distanceToSquared(bo)>(t.far-t.near)**2))&&(vo.copy(r).invert(),ve.copy(t.ray).applyMatrix4(vo),!(n.boundingBox!==null&&ve.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ve)))}_computeIntersections(t,e,n){let i,r=this.geometry,s=this.material,l=r.index,o=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,h=r.groups,d=r.drawRange;if(l!==null)if(Array.isArray(s))for(let p=0,g=h.length;p<g;p++){let m=h[p],y=s[m.materialIndex],x=Math.max(m.start,d.start),_=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let b=x,M=_;b<M;b+=3){let S=l.getX(b),E=l.getX(b+1),w=l.getX(b+2);i=wi(this,y,t,n,c,u,f,S,E,w),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),g=Math.min(l.count,d.start+d.count);for(let m=p,y=g;m<y;m+=3){let x=l.getX(m),_=l.getX(m+1),b=l.getX(m+2);i=wi(this,s,t,n,c,u,f,x,_,b),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(o!==void 0)if(Array.isArray(s))for(let p=0,g=h.length;p<g;p++){let m=h[p],y=s[m.materialIndex],x=Math.max(m.start,d.start),_=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let b=x,M=_;b<M;b+=3){let S=b,E=b+1,w=b+2;i=wi(this,y,t,n,c,u,f,S,E,w),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),g=Math.min(o.count,d.start+d.count);for(let m=p,y=g;m<y;m+=3){let x=m,_=m+1,b=m+2;i=wi(this,s,t,n,c,u,f,x,_,b),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}};function Qc(a,t,e,n,i,r,s,l){let o;if(t.side===Bn?o=n.intersectTriangle(s,r,i,!0,l):o=n.intersectTriangle(i,r,s,t.side===Je,l),o===null)return null;Ei.copy(l),Ei.applyMatrix4(a.matrixWorld);let c=e.ray.origin.distanceTo(Ei);return c<e.near||c>e.far?null:{distance:c,point:Ei.clone(),object:a}}function wi(a,t,e,n,i,r,s,l,o,c){a.getVertexPosition(l,vi),a.getVertexPosition(o,bi),a.getVertexPosition(c,Mi);let u=Qc(a,t,e,n,vi,bi,Mi,Mo);if(u){let f=new v;_t.getBarycoord(Mo,vi,bi,Mi,f),i&&(u.uv=_t.getInterpolatedAttribute(i,l,o,c,f,new W)),r&&(u.uv1=_t.getInterpolatedAttribute(r,l,o,c,f,new W)),s&&(u.normal=_t.getInterpolatedAttribute(s,l,o,c,f,new v),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let h={a:l,b:o,c,normal:new v,materialIndex:0};_t.getNormal(vi,bi,Mi,h.normal),u.face=h,u.barycoord=f}return u}function tu(a){let t={};for(let e in a){t[e]={};for(let n in a[e]){let i=a[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function yt(a){let t={};for(let e=0;e<a.length;e++){let n=tu(a[e]);for(let i in n)t[i]=n[i]}return t}var vs=class extends lt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new D,this.projectionMatrix=new D,this.projectionMatrixInverse=new D,this.coordinateSystem=Ee}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}};var as=new v,eu=new v,nu=new N,Pt=class{constructor(t=new v(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=as.subVectors(n,e).cross(eu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(as),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||nu.getNormalMatrix(t),i=this.coplanarPoint(as).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},be=new j,Ai=new v,nn=class{constructor(t=new Pt,e=new Pt,n=new Pt,i=new Pt,r=new Pt,s=new Pt){this.planes=[t,e,n,i,r,s]}set(t,e,n,i,r,s){let l=this.planes;return l[0].copy(t),l[1].copy(e),l[2].copy(n),l[3].copy(i),l[4].copy(r),l[5].copy(s),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ee){let n=this.planes,i=t.elements,r=i[0],s=i[1],l=i[2],o=i[3],c=i[4],u=i[5],f=i[6],h=i[7],d=i[8],p=i[9],g=i[10],m=i[11],y=i[12],x=i[13],_=i[14],b=i[15];if(n[0].setComponents(o-r,h-c,m-d,b-y).normalize(),n[1].setComponents(o+r,h+c,m+d,b+y).normalize(),n[2].setComponents(o+s,h+u,m+p,b+x).normalize(),n[3].setComponents(o-s,h-u,m-p,b-x).normalize(),n[4].setComponents(o-l,h-f,m-g,b-_).normalize(),e===Ee)n[5].setComponents(o+l,h+f,m+g,b+_).normalize();else if(e===ps)n[5].setComponents(l,f,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),be.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),be.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(be)}intersectsSprite(t){return be.center.set(0,0,0),be.radius=.7071067811865476,be.applyMatrix4(t.matrixWorld),this.intersectsSphere(be)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(Ai.x=i.normal.x>0?t.max.x:t.min.x,Ai.y=i.normal.y>0?t.max.y:t.min.y,Ai.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Ai)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var iu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ru=`#ifdef USE_ALPHAHASH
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
#endif`,su=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,au=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ou=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,lu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,cu=`#ifdef USE_AOMAP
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
#endif`,uu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,hu=`#ifdef USE_BATCHING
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
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,fu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,du=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,pu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,mu=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,gu=`#ifdef USE_IRIDESCENCE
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
#endif`,xu=`#ifdef USE_BUMPMAP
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
#endif`,yu=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,_u=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,vu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,bu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Mu=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Su=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Eu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,wu=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Au=`#define PI 3.141592653589793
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
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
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
} // validated`,Tu=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Ru=`vec3 transformedNormal = objectNormal;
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
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Cu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Pu=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Iu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ku=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Lu="gl_FragColor = linearToOutputTexel( gl_FragColor );",Du=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Nu=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Uu=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Fu=`#ifdef USE_ENVMAP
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
#endif`,Bu=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ou=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,zu=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Hu=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Vu=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Gu=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Wu=`#ifdef USE_GRADIENTMAP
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
}`,Xu=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Yu=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,qu=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ku=`uniform bool receiveShadow;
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
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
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
#endif`,Zu=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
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
	#endif
#endif`,$u=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ju=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ju=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Qu=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,th=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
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
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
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
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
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
#endif`,eh=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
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
		vec3 iridescenceF0;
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
		float v = 0.5 / ( gv + gl );
		return saturate(v);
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
	vec3 f0 = material.specularColor;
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
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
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
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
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
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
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
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,nh=`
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
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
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
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,ih=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,rh=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,sh=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ah=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,oh=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,lh=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ch=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,uh=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,hh=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,fh=`#if defined( USE_POINTS_UV )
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
#endif`,dh=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ph=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,mh=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,gh=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,xh=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,yh=`#ifdef USE_MORPHTARGETS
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
#endif`,_h=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,vh=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,bh=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Mh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Sh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Eh=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,wh=`#ifdef USE_NORMALMAP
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
#endif`,Ah=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Th=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Rh=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ch=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ph=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ih=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,kh=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Lh=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Dh=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Nh=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Uh=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Fh=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Bh=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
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
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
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
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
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
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Oh=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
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
#endif`,zh=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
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
#endif`,Hh=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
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
	#if NUM_POINT_LIGHT_SHADOWS > 0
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
}`,Vh=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Gh=`#ifdef USE_SKINNING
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
#endif`,Wh=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Xh=`#ifdef USE_SKINNING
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
#endif`,Yh=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,qh=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Kh=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Zh=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,$h=`#ifdef USE_TRANSMISSION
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
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Jh=`#ifdef USE_TRANSMISSION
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
#endif`,jh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Qh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,tf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ef=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,nf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,rf=`uniform sampler2D t2D;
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
}`,sf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,af=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,of=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,lf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cf=`#include <common>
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
}`,uf=`#if DEPTH_PACKING == 3200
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
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,hf=`#define DISTANCE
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
}`,ff=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,df=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,pf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mf=`uniform float scale;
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
}`,gf=`uniform vec3 diffuse;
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
}`,xf=`#include <common>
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
}`,yf=`uniform vec3 diffuse;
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
}`,_f=`#define LAMBERT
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
}`,vf=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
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
}`,bf=`#define MATCAP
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
}`,Mf=`#define MATCAP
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
}`,Sf=`#define NORMAL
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
}`,Ef=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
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
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,wf=`#define PHONG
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
}`,Af=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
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
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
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
}`,Tf=`#define STANDARD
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
}`,Rf=`#define STANDARD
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
#include <packing>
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
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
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
}`,Cf=`#define TOON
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
}`,Pf=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,If=`uniform float size;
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
}`,kf=`uniform vec3 diffuse;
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
}`,Lf=`#include <common>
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
}`,Df=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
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
}`,Nf=`uniform float rotation;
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
}`,Uf=`uniform vec3 diffuse;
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
}`,F={alphahash_fragment:iu,alphahash_pars_fragment:ru,alphamap_fragment:su,alphamap_pars_fragment:au,alphatest_fragment:ou,alphatest_pars_fragment:lu,aomap_fragment:cu,aomap_pars_fragment:uu,batching_pars_vertex:hu,batching_vertex:fu,begin_vertex:du,beginnormal_vertex:pu,bsdfs:mu,iridescence_fragment:gu,bumpmap_pars_fragment:xu,clipping_planes_fragment:yu,clipping_planes_pars_fragment:_u,clipping_planes_pars_vertex:vu,clipping_planes_vertex:bu,color_fragment:Mu,color_pars_fragment:Su,color_pars_vertex:Eu,color_vertex:wu,common:Au,cube_uv_reflection_fragment:Tu,defaultnormal_vertex:Ru,displacementmap_pars_vertex:Cu,displacementmap_vertex:Pu,emissivemap_fragment:Iu,emissivemap_pars_fragment:ku,colorspace_fragment:Lu,colorspace_pars_fragment:Du,envmap_fragment:Nu,envmap_common_pars_fragment:Uu,envmap_pars_fragment:Fu,envmap_pars_vertex:Bu,envmap_physical_pars_fragment:Zu,envmap_vertex:Ou,fog_vertex:zu,fog_pars_vertex:Hu,fog_fragment:Vu,fog_pars_fragment:Gu,gradientmap_pars_fragment:Wu,lightmap_pars_fragment:Xu,lights_lambert_fragment:Yu,lights_lambert_pars_fragment:qu,lights_pars_begin:Ku,lights_toon_fragment:$u,lights_toon_pars_fragment:Ju,lights_phong_fragment:ju,lights_phong_pars_fragment:Qu,lights_physical_fragment:th,lights_physical_pars_fragment:eh,lights_fragment_begin:nh,lights_fragment_maps:ih,lights_fragment_end:rh,logdepthbuf_fragment:sh,logdepthbuf_pars_fragment:ah,logdepthbuf_pars_vertex:oh,logdepthbuf_vertex:lh,map_fragment:ch,map_pars_fragment:uh,map_particle_fragment:hh,map_particle_pars_fragment:fh,metalnessmap_fragment:dh,metalnessmap_pars_fragment:ph,morphinstance_vertex:mh,morphcolor_vertex:gh,morphnormal_vertex:xh,morphtarget_pars_vertex:yh,morphtarget_vertex:_h,normal_fragment_begin:vh,normal_fragment_maps:bh,normal_pars_fragment:Mh,normal_pars_vertex:Sh,normal_vertex:Eh,normalmap_pars_fragment:wh,clearcoat_normal_fragment_begin:Ah,clearcoat_normal_fragment_maps:Th,clearcoat_pars_fragment:Rh,iridescence_pars_fragment:Ch,opaque_fragment:Ph,packing:Ih,premultiplied_alpha_fragment:kh,project_vertex:Lh,dithering_fragment:Dh,dithering_pars_fragment:Nh,roughnessmap_fragment:Uh,roughnessmap_pars_fragment:Fh,shadowmap_pars_fragment:Bh,shadowmap_pars_vertex:Oh,shadowmap_vertex:zh,shadowmask_pars_fragment:Hh,skinbase_vertex:Vh,skinning_pars_vertex:Gh,skinning_vertex:Wh,skinnormal_vertex:Xh,specularmap_fragment:Yh,specularmap_pars_fragment:qh,tonemapping_fragment:Kh,tonemapping_pars_fragment:Zh,transmission_fragment:$h,transmission_pars_fragment:Jh,uv_pars_fragment:jh,uv_pars_vertex:Qh,uv_vertex:tf,worldpos_vertex:ef,background_vert:nf,background_frag:rf,backgroundCube_vert:sf,backgroundCube_frag:af,cube_vert:of,cube_frag:lf,depth_vert:cf,depth_frag:uf,distanceRGBA_vert:hf,distanceRGBA_frag:ff,equirect_vert:df,equirect_frag:pf,linedashed_vert:mf,linedashed_frag:gf,meshbasic_vert:xf,meshbasic_frag:yf,meshlambert_vert:_f,meshlambert_frag:vf,meshmatcap_vert:bf,meshmatcap_frag:Mf,meshnormal_vert:Sf,meshnormal_frag:Ef,meshphong_vert:wf,meshphong_frag:Af,meshphysical_vert:Tf,meshphysical_frag:Rf,meshtoon_vert:Cf,meshtoon_frag:Pf,points_vert:If,points_frag:kf,shadow_vert:Lf,shadow_frag:Df,sprite_vert:Nf,sprite_frag:Uf},k={common:{diffuse:{value:new G(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new N},alphaMap:{value:null},alphaMapTransform:{value:new N},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new N}},envmap:{envMap:{value:null},envMapRotation:{value:new N},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new N}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new N}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new N},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new N},normalScale:{value:new W(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new N},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new N}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new N}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new N}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new G(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new G(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new N},alphaTest:{value:0},uvTransform:{value:new N}},sprite:{diffuse:{value:new G(16777215)},opacity:{value:1},center:{value:new W(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new N},alphaMap:{value:null},alphaMapTransform:{value:new N},alphaTest:{value:0}}},So={basic:{uniforms:yt([k.common,k.specularmap,k.envmap,k.aomap,k.lightmap,k.fog]),vertexShader:F.meshbasic_vert,fragmentShader:F.meshbasic_frag},lambert:{uniforms:yt([k.common,k.specularmap,k.envmap,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.fog,k.lights,{emissive:{value:new G(0)}}]),vertexShader:F.meshlambert_vert,fragmentShader:F.meshlambert_frag},phong:{uniforms:yt([k.common,k.specularmap,k.envmap,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.fog,k.lights,{emissive:{value:new G(0)},specular:{value:new G(1118481)},shininess:{value:30}}]),vertexShader:F.meshphong_vert,fragmentShader:F.meshphong_frag},standard:{uniforms:yt([k.common,k.envmap,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.roughnessmap,k.metalnessmap,k.fog,k.lights,{emissive:{value:new G(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:F.meshphysical_vert,fragmentShader:F.meshphysical_frag},toon:{uniforms:yt([k.common,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.gradientmap,k.fog,k.lights,{emissive:{value:new G(0)}}]),vertexShader:F.meshtoon_vert,fragmentShader:F.meshtoon_frag},matcap:{uniforms:yt([k.common,k.bumpmap,k.normalmap,k.displacementmap,k.fog,{matcap:{value:null}}]),vertexShader:F.meshmatcap_vert,fragmentShader:F.meshmatcap_frag},points:{uniforms:yt([k.points,k.fog]),vertexShader:F.points_vert,fragmentShader:F.points_frag},dashed:{uniforms:yt([k.common,k.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:F.linedashed_vert,fragmentShader:F.linedashed_frag},depth:{uniforms:yt([k.common,k.displacementmap]),vertexShader:F.depth_vert,fragmentShader:F.depth_frag},normal:{uniforms:yt([k.common,k.bumpmap,k.normalmap,k.displacementmap,{opacity:{value:1}}]),vertexShader:F.meshnormal_vert,fragmentShader:F.meshnormal_frag},sprite:{uniforms:yt([k.sprite,k.fog]),vertexShader:F.sprite_vert,fragmentShader:F.sprite_frag},background:{uniforms:{uvTransform:{value:new N},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:F.background_vert,fragmentShader:F.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new N}},vertexShader:F.backgroundCube_vert,fragmentShader:F.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:F.cube_vert,fragmentShader:F.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:F.equirect_vert,fragmentShader:F.equirect_frag},distanceRGBA:{uniforms:yt([k.common,k.displacementmap,{referencePosition:{value:new v},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:F.distanceRGBA_vert,fragmentShader:F.distanceRGBA_frag},shadow:{uniforms:yt([k.lights,k.fog,{color:{value:new G(0)},opacity:{value:1}}]),vertexShader:F.shadow_vert,fragmentShader:F.shadow_frag}};So.physical={uniforms:yt([So.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new N},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new N},clearcoatNormalScale:{value:new W(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new N},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new N},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new N},sheen:{value:0},sheenColor:{value:new G(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new N},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new N},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new N},transmissionSamplerSize:{value:new W},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new N},attenuationDistance:{value:0},attenuationColor:{value:new G(0)},specularColor:{value:new G(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new N},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new N},anisotropyVector:{value:new W},anisotropyMap:{value:null},anisotropyMapTransform:{value:new N}}]),vertexShader:F.meshphysical_vert,fragmentShader:F.meshphysical_frag};var bs=class extends vs{constructor(t=-1,e=1,n=1,i=-1,r=.1,s=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=s,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,s){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,s=n+t,l=i+e,o=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,s=r+c*this.view.width,l-=u*this.view.offsetY,o=l-u*this.view.height}this.projectionMatrix.makeOrthographic(r,s,l,o,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Se=(1+Math.sqrt(5))/2,qe=1/Se,Ep=[new v(-Se,qe,0),new v(Se,qe,0),new v(-qe,0,Se),new v(qe,0,Se),new v(0,Se,-qe),new v(0,Se,qe),new v(-1,1,-1),new v(1,1,-1),new v(-1,1,1),new v(1,1,1)];var wp=new Float32Array(16),Ap=new Float32Array(9),Tp=new Float32Array(4);var Ui=class extends Dn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Lc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}};var Rp={[Xa]:Ya,[qa]:$a,[Ka]:Ja,[ki]:Za,[Ya]:Xa,[$a]:qa,[Ja]:Ka,[Za]:ki};var Ae=class extends lt{constructor(){super(),this.isGroup=!0,this.type="Group"}};var Nn=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=ds,this.updateRanges=[],this.version=0,this.uuid=ce()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ce()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ce()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},gt=new v,Un=class a{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)gt.fromBufferAttribute(this,e),gt.applyMatrix4(t),this.setXYZ(e,gt.x,gt.y,gt.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)gt.fromBufferAttribute(this,e),gt.applyNormalMatrix(t),this.setXYZ(e,gt.x,gt.y,gt.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)gt.fromBufferAttribute(this,e),gt.transformDirection(t),this.setXYZ(e,gt.x,gt.y,gt.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=Vt(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=V(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=V(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=V(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=V(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=V(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Vt(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Vt(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Vt(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Vt(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=V(e,this.array),n=V(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=V(e,this.array),n=V(n,this.array),i=V(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=V(e,this.array),n=V(n,this.array),i=V(i,this.array),r=V(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new X(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new a(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var ue=class extends Et{constructor(t=null,e=1,n=1,i,r,s,l,o,c=to,u=to,f,h){super(null,s,l,o,c,u,i,r,f,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Qt=class extends X{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Ke=new D,Eo=new D,Ti=[],wo=new H,Ff=new D,Pn=new wt,In=new j,Te=class extends wt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Qt(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Ff)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new H),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ke),wo.copy(t.boundingBox).applyMatrix4(Ke),this.boundingBox.union(wo)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new j),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ke),In.copy(t.boundingSphere).applyMatrix4(Ke),this.boundingSphere.union(In)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,s=t*r+1;for(let l=0;l<n.length;l++)n[l]=i[s+l]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Pn.geometry=this.geometry,Pn.material=this.material,Pn.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),In.copy(this.boundingSphere),In.applyMatrix4(n),t.ray.intersectsSphere(In)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Ke),Eo.multiplyMatrices(n,Ke),Pn.matrixWorld=Eo,Pn.raycast(t,Ti);for(let s=0,l=Ti.length;s<l;s++){let o=Ti[s];o.instanceId=r,o.object=this,e.push(o)}Ti.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Qt(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new ue(new Float32Array(i*this.count),i,this.count,Ic,Li));let r=this.morphTexture.source.data.data,s=0;for(let c=0;c<n.length;c++)s+=n[c];let l=this.geometry.morphTargetsRelative?1:1-s,o=i*t;r[o]=l,r.set(n,o+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};function Bf(a,t){return a.z-t.z}function Of(a,t){return t.z-a.z}var Ms=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(t,e,n){let i=this.pool,r=this.list;this.index>=i.length&&i.push({start:-1,count:-1,z:-1,index:-1});let s=i[this.index];r.push(s),this.index++,s.start=t.start,s.count=t.count,s.z=e,s.index=n}reset(){this.list.length=0,this.index=0}},le=new D,os=new D,zf=new D,Hf=new G(1,1,1),Ao=new D,ls=new nn,Ri=new H,Me=new j,kn=new v,To=new v,Vf=new v,cs=new Ms,dt=new wt,Ci=[];function Gf(a,t,e=0){let n=t.itemSize;if(a.isInterleavedBufferAttribute||a.array.constructor!==t.array.constructor){let i=a.count;for(let r=0;r<i;r++)for(let s=0;s<n;s++)t.setComponent(r+e,s,a.getComponent(r,s))}else t.array.set(a.array,e*n);t.needsUpdate=!0}var Fi=class extends wt{get maxInstanceCount(){return this._maxInstanceCount}constructor(t,e,n=e*2,i){super(new It,i),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._drawInfo=[],this._availableInstanceIds=[],this._drawRanges=[],this._reservedRanges=[],this._bounds=[],this._maxInstanceCount=t,this._maxVertexCount=e,this._maxIndexCount=n,this._geometryInitialized=!1,this._geometryCount=0,this._multiDrawCounts=new Int32Array(t),this._multiDrawStarts=new Int32Array(t),this._multiDrawCount=0,this._multiDrawInstances=null,this._visibilityChanged=!0,this._matricesTexture=null,this._indirectTexture=null,this._colorsTexture=null,this._initMatricesTexture(),this._initIndirectTexture()}_initMatricesTexture(){let t=Math.sqrt(this._maxInstanceCount*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4),n=new ue(e,t,t,Ln,Li);this._matricesTexture=n}_initIndirectTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Uint32Array(t*t),n=new ue(e,t,t,kc,Pc);this._indirectTexture=n}_initColorsTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Float32Array(t*t*4).fill(1),n=new ue(e,t,t,Ln,Li);n.colorSpace=Rt.workingColorSpace,this._colorsTexture=n}_initializeGeometry(t){let e=this.geometry,n=this._maxVertexCount,i=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in t.attributes){let s=t.getAttribute(r),{array:l,itemSize:o,normalized:c}=s,u=new l.constructor(n*o),f=new X(u,o,c);e.setAttribute(r,f)}if(t.getIndex()!==null){let r=n>65535?new Uint32Array(i):new Uint16Array(i);e.setIndex(new X(r,1))}this._geometryInitialized=!0}}_validateGeometry(t){let e=this.geometry;if(!!t.getIndex()!=!!e.getIndex())throw new Error('BatchedMesh: All geometries must consistently have "index".');for(let n in e.attributes){if(!t.hasAttribute(n))throw new Error(`BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let i=t.getAttribute(n),r=e.getAttribute(n);if(i.itemSize!==r.itemSize||i.normalized!==r.normalized)throw new Error("BatchedMesh: All attributes must have a consistent itemSize and normalized value.")}}setCustomSort(t){return this.customSort=t,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new H);let t=this.boundingBox,e=this._drawInfo;t.makeEmpty();for(let n=0,i=e.length;n<i;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,le),this.getBoundingBoxAt(r,Ri).applyMatrix4(le),t.union(Ri)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new j);let t=this.boundingSphere,e=this._drawInfo;t.makeEmpty();for(let n=0,i=e.length;n<i;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,le),this.getBoundingSphereAt(r,Me).applyMatrix4(le),t.union(Me)}}addInstance(t){if(this._drawInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("BatchedMesh: Maximum item count reached.");let n={visible:!0,active:!0,geometryIndex:t},i=null;this._availableInstanceIds.length>0?(i=this._availableInstanceIds.pop(),this._drawInfo[i]=n):(i=this._drawInfo.length,this._drawInfo.push(n));let r=this._matricesTexture,s=r.image.data;zf.toArray(s,i*16),r.needsUpdate=!0;let l=this._colorsTexture;return l&&(Hf.toArray(l.image.data,i*4),l.needsUpdate=!0),i}addGeometry(t,e=-1,n=-1){if(this._initializeGeometry(t),this._validateGeometry(t),this._drawInfo.length>=this._maxInstanceCount)throw new Error("BatchedMesh: Maximum item count reached.");let i={vertexStart:-1,vertexCount:-1,indexStart:-1,indexCount:-1},r=null,s=this._reservedRanges,l=this._drawRanges,o=this._bounds;this._geometryCount!==0&&(r=s[s.length-1]),e===-1?i.vertexCount=t.getAttribute("position").count:i.vertexCount=e,r===null?i.vertexStart=0:i.vertexStart=r.vertexStart+r.vertexCount;let c=t.getIndex(),u=c!==null;if(u&&(n===-1?i.indexCount=c.count:i.indexCount=n,r===null?i.indexStart=0:i.indexStart=r.indexStart+r.indexCount),i.indexStart!==-1&&i.indexStart+i.indexCount>this._maxIndexCount||i.vertexStart+i.vertexCount>this._maxVertexCount)throw new Error("BatchedMesh: Reserved space request exceeds the maximum buffer size.");let f=this._geometryCount;return this._geometryCount++,s.push(i),l.push({start:u?i.indexStart:i.vertexStart,count:-1}),o.push({boxInitialized:!1,box:new H,sphereInitialized:!1,sphere:new j}),this.setGeometryAt(f,t),f}setGeometryAt(t,e){if(t>=this._geometryCount)throw new Error("BatchedMesh: Maximum geometry count reached.");this._validateGeometry(e);let n=this.geometry,i=n.getIndex()!==null,r=n.getIndex(),s=e.getIndex(),l=this._reservedRanges[t];if(i&&s.count>l.indexCount||e.attributes.position.count>l.vertexCount)throw new Error("BatchedMesh: Reserved space not large enough for provided geometry.");let o=l.vertexStart,c=l.vertexCount;for(let d in n.attributes){let p=e.getAttribute(d),g=n.getAttribute(d);Gf(p,g,o);let m=p.itemSize;for(let y=p.count,x=c;y<x;y++){let _=o+y;for(let b=0;b<m;b++)g.setComponent(_,b,0)}g.needsUpdate=!0,g.addUpdateRange(o*m,c*m)}if(i){let d=l.indexStart;for(let p=0;p<s.count;p++)r.setX(d+p,o+s.getX(p));for(let p=s.count,g=l.indexCount;p<g;p++)r.setX(d+p,o);r.needsUpdate=!0,r.addUpdateRange(d,l.indexCount)}let u=this._bounds[t];e.boundingBox!==null?(u.box.copy(e.boundingBox),u.boxInitialized=!0):u.boxInitialized=!1,e.boundingSphere!==null?(u.sphere.copy(e.boundingSphere),u.sphereInitialized=!0):u.sphereInitialized=!1;let f=this._drawRanges[t],h=e.getAttribute("position");return f.count=i?s.count:h.count,this._visibilityChanged=!0,t}deleteInstance(t){let e=this._drawInfo;return t>=e.length||e[t].active===!1?this:(e[t].active=!1,this._availableInstanceIds.push(t),this._visibilityChanged=!0,this)}getBoundingBoxAt(t,e){if(t>=this._geometryCount)return null;let n=this._bounds[t],i=n.box,r=this.geometry;if(n.boxInitialized===!1){i.makeEmpty();let s=r.index,l=r.attributes.position,o=this._drawRanges[t];for(let c=o.start,u=o.start+o.count;c<u;c++){let f=c;s&&(f=s.getX(f)),i.expandByPoint(kn.fromBufferAttribute(l,f))}n.boxInitialized=!0}return e.copy(i),e}getBoundingSphereAt(t,e){if(t>=this._geometryCount)return null;let n=this._bounds[t],i=n.sphere,r=this.geometry;if(n.sphereInitialized===!1){i.makeEmpty(),this.getBoundingBoxAt(t,Ri),Ri.getCenter(i.center);let s=r.index,l=r.attributes.position,o=this._drawRanges[t],c=0;for(let u=o.start,f=o.start+o.count;u<f;u++){let h=u;s&&(h=s.getX(h)),kn.fromBufferAttribute(l,h),c=Math.max(c,i.center.distanceToSquared(kn))}i.radius=Math.sqrt(c),n.sphereInitialized=!0}return e.copy(i),e}setMatrixAt(t,e){let n=this._drawInfo,i=this._matricesTexture,r=this._matricesTexture.image.data;return t>=n.length||n[t].active===!1?this:(e.toArray(r,t*16),i.needsUpdate=!0,this)}getMatrixAt(t,e){let n=this._drawInfo,i=this._matricesTexture.image.data;return t>=n.length||n[t].active===!1?null:e.fromArray(i,t*16)}setColorAt(t,e){this._colorsTexture===null&&this._initColorsTexture();let n=this._colorsTexture,i=this._colorsTexture.image.data,r=this._drawInfo;return t>=r.length||r[t].active===!1?this:(e.toArray(i,t*4),n.needsUpdate=!0,this)}getColorAt(t,e){let n=this._colorsTexture.image.data,i=this._drawInfo;return t>=i.length||i[t].active===!1?null:e.fromArray(n,t*4)}setVisibleAt(t,e){let n=this._drawInfo;return t>=n.length||n[t].active===!1||n[t].visible===e?this:(n[t].visible=e,this._visibilityChanged=!0,this)}getVisibleAt(t){let e=this._drawInfo;return t>=e.length||e[t].active===!1?!1:e[t].visible}setGeometryIdAt(t,e){let n=this._drawInfo;return t>=n.length||n[t].active===!1||e<0||e>=this._geometryCount?null:(n[t].geometryIndex=e,this)}getGeometryIdAt(t){let e=this._drawInfo;return t>=e.length||e[t].active===!1?-1:e[t].geometryIndex}getGeometryRangeAt(t,e={}){if(t<0||t>=this._geometryCount)return null;let n=this._drawRanges[t];return e.start=n.start,e.count=n.count,e}raycast(t,e){let n=this._drawInfo,i=this._drawRanges,r=this.matrixWorld,s=this.geometry;dt.material=this.material,dt.geometry.index=s.index,dt.geometry.attributes=s.attributes,dt.geometry.boundingBox===null&&(dt.geometry.boundingBox=new H),dt.geometry.boundingSphere===null&&(dt.geometry.boundingSphere=new j);for(let l=0,o=n.length;l<o;l++){if(!n[l].visible||!n[l].active)continue;let c=n[l].geometryIndex,u=i[c];dt.geometry.setDrawRange(u.start,u.count),this.getMatrixAt(l,dt.matrixWorld).premultiply(r),this.getBoundingBoxAt(c,dt.geometry.boundingBox),this.getBoundingSphereAt(c,dt.geometry.boundingSphere),dt.raycast(t,Ci);for(let f=0,h=Ci.length;f<h;f++){let d=Ci[f];d.object=this,d.batchId=l,e.push(d)}Ci.length=0}dt.material=null,dt.geometry.index=null,dt.geometry.attributes={},dt.geometry.setDrawRange(0,1/0)}copy(t){return super.copy(t),this.geometry=t.geometry.clone(),this.perObjectFrustumCulled=t.perObjectFrustumCulled,this.sortObjects=t.sortObjects,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this._drawRanges=t._drawRanges.map(e=>({...e})),this._reservedRanges=t._reservedRanges.map(e=>({...e})),this._drawInfo=t._drawInfo.map(e=>({...e})),this._bounds=t._bounds.map(e=>({boxInitialized:e.boxInitialized,box:e.box.clone(),sphereInitialized:e.sphereInitialized,sphere:e.sphere.clone()})),this._maxInstanceCount=t._maxInstanceCount,this._maxVertexCount=t._maxVertexCount,this._maxIndexCount=t._maxIndexCount,this._geometryInitialized=t._geometryInitialized,this._geometryCount=t._geometryCount,this._multiDrawCounts=t._multiDrawCounts.slice(),this._multiDrawStarts=t._multiDrawStarts.slice(),this._matricesTexture=t._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),this._colorsTexture!==null&&(this._colorsTexture=t._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()),this}dispose(){return this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null),this}onBeforeRender(t,e,n,i,r){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let s=i.getIndex(),l=s===null?1:s.array.BYTES_PER_ELEMENT,o=this._drawInfo,c=this._multiDrawStarts,u=this._multiDrawCounts,f=this._drawRanges,h=this.perObjectFrustumCulled,d=this._indirectTexture,p=d.image.data;h&&(Ao.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse).multiply(this.matrixWorld),ls.setFromProjectionMatrix(Ao,t.coordinateSystem));let g=0;if(this.sortObjects){os.copy(this.matrixWorld).invert(),kn.setFromMatrixPosition(n.matrixWorld).applyMatrix4(os),To.set(0,0,-1).transformDirection(n.matrixWorld).transformDirection(os);for(let x=0,_=o.length;x<_;x++)if(o[x].visible&&o[x].active){let b=o[x].geometryIndex;this.getMatrixAt(x,le),this.getBoundingSphereAt(b,Me).applyMatrix4(le);let M=!1;if(h&&(M=!ls.intersectsSphere(Me)),!M){let S=Vf.subVectors(Me.center,kn).dot(To);cs.push(f[b],S,x)}}let m=cs.list,y=this.customSort;y===null?m.sort(r.transparent?Of:Bf):y.call(this,m,n);for(let x=0,_=m.length;x<_;x++){let b=m[x];c[g]=b.start*l,u[g]=b.count,p[g]=b.index,g++}cs.reset()}else for(let m=0,y=o.length;m<y;m++)if(o[m].visible&&o[m].active){let x=o[m].geometryIndex,_=!1;if(h&&(this.getMatrixAt(m,le),this.getBoundingSphereAt(x,Me).applyMatrix4(le),_=!ls.intersectsSphere(Me)),!_){let b=f[x];c[g]=b.start*l,u[g]=b.count,p[g]=m,g++}}d.needsUpdate=!0,this._multiDrawCount=g,this._visibilityChanged=!1}onBeforeShadow(t,e,n,i,r,s){this.onBeforeRender(t,null,i,r,s)}};var Bi=class a extends It{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],s=[],l=[],o=[],c=new v,u=new W;s.push(0,0,0),l.push(0,0,1),o.push(.5,.5);for(let f=0,h=3;f<=e;f++,h+=3){let d=n+f/e*i;c.x=t*Math.cos(d),c.y=t*Math.sin(d),s.push(c.x,c.y,c.z),l.push(0,0,1),u.x=(s[h]/t+1)/2,u.y=(s[h+1]/t+1)/2,o.push(u.x,u.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new $e(s,3)),this.setAttribute("normal",new $e(l,3)),this.setAttribute("uv",new $e(o,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.segments,t.thetaStart,t.thetaLength)}};var Oi=class extends Dn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new G(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new G(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Dc,this.normalScale=new W(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new en,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function Pi(a,t,e){return!a||!e&&a.constructor===t?a:typeof t.BYTES_PER_ELEMENT=="number"?new t(a):Array.prototype.slice.call(a)}function Wf(a){return ArrayBuffer.isView(a)&&!(a instanceof DataView)}var rn=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];n:{t:{let s;e:{i:if(!(t<i)){for(let l=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===l)break;if(r=i,i=e[++n],t<i)break t}s=e.length;break e}if(!(t>=r)){let l=e[1];t<l&&(n=2,r=l);for(let o=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===o)break;if(i=r,r=e[--n-1],t>=r)break t}s=n,n=0;break e}break n}for(;n<s;){let l=n+s>>>1;t<e[l]?s=l:n=l+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let s=0;s!==i;++s)e[s]=n[r+s];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ss=class extends rn{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:eo,endingEnd:eo}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,s=t+1,l=i[r],o=i[s];if(l===void 0)switch(this.getSettings_().endingStart){case no:r=t,l=2*e-n;break;case io:r=i.length-2,l=e+i[r]-i[r+1];break;default:r=t,l=n}if(o===void 0)switch(this.getSettings_().endingEnd){case no:s=t,o=2*n-e;break;case io:s=1,o=n+i[1]-i[0];break;default:s=t-1,o=e}let c=(n-e)*.5,u=this.valueSize;this._weightPrev=c/(e-l),this._weightNext=c/(o-n),this._offsetPrev=r*u,this._offsetNext=s*u}interpolate_(t,e,n,i){let r=this.resultBuffer,s=this.sampleValues,l=this.valueSize,o=t*l,c=o-l,u=this._offsetPrev,f=this._offsetNext,h=this._weightPrev,d=this._weightNext,p=(n-e)/(i-e),g=p*p,m=g*p,y=-h*m+2*h*g-h*p,x=(1+h)*m+(-1.5-2*h)*g+(-.5+h)*p+1,_=(-1-d)*m+(1.5+d)*g+.5*p,b=d*m-d*g;for(let M=0;M!==l;++M)r[M]=y*s[u+M]+x*s[c+M]+_*s[o+M]+b*s[f+M];return r}},Es=class extends rn{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,s=this.sampleValues,l=this.valueSize,o=t*l,c=o-l,u=(n-e)/(i-e),f=1-u;for(let h=0;h!==l;++h)r[h]=s[c+h]*f+s[o+h]*u;return r}},ws=class extends rn{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},Ot=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Pi(e,this.TimeBufferType),this.values=Pi(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Pi(t.times,Array),values:Pi(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ws(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Es(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ss(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Di:e=this.InterpolantFactoryMethodDiscrete;break;case hs:e=this.InterpolantFactoryMethodLinear;break;case Br:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Di;case this.InterpolantFactoryMethodLinear:return hs;case this.InterpolantFactoryMethodSmooth:return Br}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,r=0,s=i-1;for(;r!==i&&n[r]<t;)++r;for(;s!==-1&&n[s]>e;)--s;if(++s,r!==0||s!==i){r>=s&&(s=Math.max(s,1),r=s-1);let l=this.getValueSize();this.times=n.slice(r,s),this.values=this.values.slice(r*l,s*l)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let s=null;for(let l=0;l!==r;l++){let o=n[l];if(typeof o=="number"&&isNaN(o)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,l,o),t=!1;break}if(s!==null&&s>o){console.error("THREE.KeyframeTrack: Out of order keys.",this,l,o,s),t=!1;break}s=o}if(i!==void 0&&Wf(i))for(let l=0,o=i.length;l!==o;++l){let c=i[l];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,l,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Br,r=t.length-1,s=1;for(let l=1;l<r;++l){let o=!1,c=t[l],u=t[l+1];if(c!==u&&(l!==1||c!==t[0]))if(i)o=!0;else{let f=l*n,h=f-n,d=f+n;for(let p=0;p!==n;++p){let g=e[f+p];if(g!==e[h+p]||g!==e[d+p]){o=!0;break}}}if(o){if(l!==s){t[s]=t[l];let f=l*n,h=s*n;for(let d=0;d!==n;++d)e[h+d]=e[f+d]}++s}}if(r>0){t[s]=t[r];for(let l=r*n,o=s*n,c=0;c!==n;++c)e[o+c]=e[l+c];++s}return s!==t.length?(this.times=t.slice(0,s),this.values=e.slice(0,s*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};Ot.prototype.TimeBufferType=Float32Array;Ot.prototype.ValueBufferType=Float32Array;Ot.prototype.DefaultInterpolation=hs;var Re=class extends Ot{constructor(t,e,n){super(t,e,n)}};Re.prototype.ValueTypeName="bool";Re.prototype.ValueBufferType=Array;Re.prototype.DefaultInterpolation=Di;Re.prototype.InterpolantFactoryMethodLinear=void 0;Re.prototype.InterpolantFactoryMethodSmooth=void 0;var As=class extends Ot{};As.prototype.ValueTypeName="color";var Ts=class extends Ot{};Ts.prototype.ValueTypeName="number";var Rs=class extends rn{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,s=this.sampleValues,l=this.valueSize,o=(n-e)/(i-e),c=t*l;for(let u=c+l;c!==u;c+=4)et.slerpFlat(r,0,s,c-l,s,c,o);return r}},zi=class extends Ot{InterpolantFactoryMethodLinear(t){return new Rs(this.times,this.values,this.getValueSize(),t)}};zi.prototype.ValueTypeName="quaternion";zi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ce=class extends Ot{constructor(t,e,n){super(t,e,n)}};Ce.prototype.ValueTypeName="string";Ce.prototype.ValueBufferType=Array;Ce.prototype.DefaultInterpolation=Di;Ce.prototype.InterpolantFactoryMethodLinear=void 0;Ce.prototype.InterpolantFactoryMethodSmooth=void 0;var Cs=class extends Ot{};Cs.prototype.ValueTypeName="vector";var Ro={enabled:!1,files:{},add:function(a,t){this.enabled!==!1&&(this.files[a]=t)},get:function(a){if(this.enabled!==!1)return this.files[a]},remove:function(a){delete this.files[a]},clear:function(){this.files={}}},Ps=class{constructor(t,e,n){let i=this,r=!1,s=0,l=0,o,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(u){l++,r===!1&&i.onStart!==void 0&&i.onStart(u,s,l),r=!0},this.itemEnd=function(u){s++,i.onProgress!==void 0&&i.onProgress(u,s,l),s===l&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(u){i.onError!==void 0&&i.onError(u)},this.resolveURL=function(u){return o?o(u):u},this.setURLModifier=function(u){return o=u,this},this.addHandler=function(u,f){return c.push(u,f),this},this.removeHandler=function(u){let f=c.indexOf(u);return f!==-1&&c.splice(f,2),this},this.getHandler=function(u){for(let f=0,h=c.length;f<h;f+=2){let d=c[f],p=c[f+1];if(d.global&&(d.lastIndex=0),d.test(u))return p}return null}}},Xf=new Ps,Fn=class{constructor(t){this.manager=t!==void 0?t:Xf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Fn.DEFAULT_MATERIAL_NAME="__DEFAULT";var Is=class extends Fn{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,s=Ro.get(t);if(s!==void 0)return r.manager.itemStart(t),setTimeout(function(){e&&e(s),r.manager.itemEnd(t)},0),s;let l=ms("img");function o(){u(),Ro.add(t,this),e&&e(this),r.manager.itemEnd(t)}function c(f){u(),i&&i(f),r.manager.itemError(t),r.manager.itemEnd(t)}function u(){l.removeEventListener("load",o,!1),l.removeEventListener("error",c,!1)}return l.addEventListener("load",o,!1),l.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(l.crossOrigin=this.crossOrigin),r.manager.itemStart(t),l.src=t,l}};var Hi=class extends Fn{constructor(t){super(t)}load(t,e,n,i){let r=new Et,s=new Is(this.manager);return s.setCrossOrigin(this.crossOrigin),s.setPath(this.path),s.load(t,function(l){r.image=l,r.needsUpdate=!0,e!==void 0&&e(r)},n,i),r}},Vi=class extends lt{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new G(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Gi=class extends Vi{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(lt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new G(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},us=new D,Co=new v,Po=new v,ks=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new W(512,512),this.map=null,this.mapPass=null,this.matrix=new D,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new nn,this._frameExtents=new W(1,1),this._viewportCount=1,this._viewports=[new Qe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;Co.setFromMatrixPosition(t.matrixWorld),e.position.copy(Co),Po.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Po),e.updateMatrixWorld(),us.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(us),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(us)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Ls=class extends ks{constructor(){super(new bs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Wi=class extends Vi{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(lt.DEFAULT_UP),this.updateMatrix(),this.target=new lt,this.shadow=new Ls}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var Bs="\\[\\]\\.:\\/",Yf=new RegExp("["+Bs+"]","g"),Os="[^"+Bs+"]",qf="[^"+Bs.replace("\\.","")+"]",Kf=/((?:WC+[\/:])*)/.source.replace("WC",Os),Zf=/(WCOD+)?/.source.replace("WCOD",qf),$f=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Os),Jf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Os),jf=new RegExp("^"+Kf+Zf+$f+Jf+"$"),Qf=["material","materials","bones","map"],Ds=class{constructor(t,e,n){let i=n||K.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},K=class a{constructor(t,e,n){this.path=e,this.parsedPath=n||a.parseTrackName(e),this.node=a.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new a.Composite(t,e,n):new a(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Yf,"")}static parseTrackName(t){let e=jf.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Qf.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let s=0;s<r.length;s++){let l=r[s];if(l.name===e||l.uuid===e)return l;let o=n(l.children);if(o)return o}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=a.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let s=t[i];if(s===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let l=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?l=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(l=this.Versioning.MatrixWorldNeedsUpdate);let o=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}o=this.BindingType.ArrayElement,this.resolvedProperty=s,this.propertyIndex=r}else s.fromArray!==void 0&&s.toArray!==void 0?(o=this.BindingType.HasFromToArray,this.resolvedProperty=s):Array.isArray(s)?(o=this.BindingType.EntireArray,this.resolvedProperty=s):this.propertyName=i;this.getValue=this.GetterByBindingType[o],this.setValue=this.SetterByBindingTypeAndVersioning[o][l]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};K.Composite=Ds;K.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};K.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};K.prototype.GetterByBindingType=[K.prototype._getValue_direct,K.prototype._getValue_array,K.prototype._getValue_arrayElement,K.prototype._getValue_toArray];K.prototype.SetterByBindingTypeAndVersioning=[[K.prototype._setValue_direct,K.prototype._setValue_direct_setNeedsUpdate,K.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[K.prototype._setValue_array,K.prototype._setValue_array_setNeedsUpdate,K.prototype._setValue_array_setMatrixWorldNeedsUpdate],[K.prototype._setValue_arrayElement,K.prototype._setValue_arrayElement_setNeedsUpdate,K.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[K.prototype._setValue_fromArray,K.prototype._setValue_fromArray_setNeedsUpdate,K.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Cp=new Float32Array(1);var Io=new D,sn=class{constructor(t,e,n=0,i=1/0){this.ray=new tn(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new Ni,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Io.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Io),this}intersectObject(t,e=!0,n=[]){return Ns(t,this,n,e),n.sort(ko),n}intersectObjects(t,e=!0,n=[]){for(let i=0,r=t.length;i<r;i++)Ns(t[i],this,n,e);return n.sort(ko),n}};function ko(a,t){return a.distance-t.distance}function Ns(a,t,e,n){let i=!0;if(a.layers.test(t.layers)&&a.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){let r=a.children;for(let s=0,l=r.length;s<l;s++)Ns(r[s],t,e,!0)}}var Lo=new v,Ii=new v,vt=class{constructor(t=new v,e=new v){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){Lo.subVectors(t,this.start),Ii.subVectors(this.end,this.start);let n=Ii.dot(Ii),r=Ii.dot(Lo)/n;return e&&(r=pt(r,0,1)),r}closestPointToPoint(t,e,n){let i=this.closestPointToPointParameter(t,e);return this.delta(n).multiplyScalar(i).add(this.start)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Xi}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Xi);var B=Math.PI/180,Ki=5.6;var zn=-Math.PI/2,Hn={half:2.05,mid:1.55,side:1};var td=Ki-.55,Yi=-143*B,Ho=4.45,Vo=3.3;var Go=.2,te={a:172*B,r:4.15,out:1.05,hole:1.14,a0:-8*B,mouth:.8},ed=[4.5,6.5,2.5,.5,-1.5].map(a=>a*Math.PI/8),z=(a,t="kemer",e={})=>({a:a*B,w:1.75,uc:t,depth:2.3,top:2.55,y0:0,...e}),At=(a,t=1.2,e=.5)=>({a:a*B,w:t,d:e}),nd=a=>z(a,"kemer",{w:1.35,depth:.75,top:2.75,y0:.42});var qi=" Bu kat\u0131n foto\u011Fraf\u0131 yok; d\xFCzen temsil\xEEdir.",Zi=[{n:-1,name:"M\xFCze ma\u011Fazas\u0131 (alt kat)",plaster:!1,h:3.3,zemin:"parke",niches:[z(20,"kor",{depth:1.3}),z(90,"kor",{depth:1.3}),z(160,"kor",{depth:1.3})],slabs:[],items:[{id:"k-1-raf",kind:"raf",angle:55*B,solid:.9,name:"Hediyelik raflar",text:"Kat panosunda -1. kat m\xFCze ma\u011Fazas\u0131 olarak ge\xE7er: raflarda seramikler, kitaplar ve kutular."+qi},{id:"k-1-kilim",kind:"kilim",angle:126*B,solid:.85,name:"Dokuma dolab\u0131",text:"M\xFCze ma\u011Fazalar\u0131nda el dokumas\u0131 kilim ve yazmalar sat\u0131l\u0131r."+qi},{id:"k-1-raf2",kind:"raf",angle:-18*B,solid:.9,decor:!0,name:"Raf"},{id:"k-1-blok",kind:"blok",at:[.6,1.1],rot:.5,solid:.95,name:"Ta\u015F sergi blo\u011Fu",text:"\xDCst\xFCne dokuma serilmi\u015F mermer blok."+qi},{id:"k-1-sehpa",kind:"sehpa",at:[-2,1.4],rot:-.6,solid:.7,decor:!0,name:"Sehpa"}]},{n:0,name:"Giri\u015F",plaster:!1,h:3.5,zemin:"parke",niches:[z(90,"kapi",{w:2.2,top:3.3,depth:2.62}),z(25,"kor",{depth:1.2}),z(155,"kor",{depth:1.2})],slabs:[At(60),At(122)],items:[{id:"k0-gise",kind:"gise",at:[3.1,-.4],rot:-Math.PI/2,solid:.95,name:"Bilet kontrol\xFC",text:"Kuleye yandaki ta\u015F merdivenle \xE7\u0131k\u0131l\u0131p kap\u0131dan girilir; kap\u0131n\u0131n \xFCst\xFCnde mermer kitabe vard\u0131r. Giri\u015F hol\xFCn\xFCn i\xE7i foto\u011Fraflanmad\u0131, bu d\xFCzen temsil\xEEdir."},{id:"k0-turnike",kind:"turnike",at:[0,1.6],solid:0,decor:!0,name:"Turnike"},{id:"k0-pano",kind:"pano",angle:122*B,name:"Galata Kulesi",text:'Kule 1348\u2019de Cenevizliler taraf\u0131ndan "Christea Turris" (\u0130sa Kulesi) ad\u0131yla, Galata surlar\u0131n\u0131n en y\xFCksek noktas\u0131 olarak yap\u0131ld\u0131. Bug\xFCn K\xFClt\xFCr ve Turizm Bakanl\u0131\u011F\u0131\u2019na ba\u011Fl\u0131 bir m\xFCzedir.'},{id:"k0-kitabe",kind:"mermer",angle:60*B,name:"Kitabe",text:"Kulenin giri\u015F kap\u0131s\u0131n\u0131n \xFCst\xFCnde, Osmanl\u0131 d\xF6nemindeki onar\u0131m\u0131 anlatan mermer bir kitabe bulunur. Buradaki levha temsil\xEEdir, metni okunmaz."},{id:"k0-cikis",kind:"kapi",angle:Math.PI/2,decor:!0,name:"Meydana \xE7\u0131k",to:"meydan"}]},{n:1,name:"M\xFCze ma\u011Fazas\u0131",plaster:!1,h:3.4,zemin:"parke",niches:[z(-28,"kemer",{w:1.35,y0:1.15,top:2.65,depth:1.8}),z(42),z(98),z(186,"kor",{depth:1.1,w:1.5,top:2.2})],slabs:[],items:[{id:"k1-kilim",kind:"kilim",angle:152*B,solid:.85,name:"Kilim dolab\u0131",text:"Ah\u015Fap dolapta as\u0131l\u0131 kilim ve heybeler: Anadolu dokumalar\u0131ndan \xF6rnekler."},{id:"k1-aski",kind:"aski",at:[.15,-1.75],rot:0,solid:.45,name:"\u0130stanbul ti\u015F\xF6rtleri",text:'Asans\xF6rlerin \xF6n\xFCndeki ask\u0131da k\u0131rm\u0131z\u0131 "\u0130stanbul" ti\u015F\xF6rtleri as\u0131l\u0131d\u0131r.'},{id:"k1-raf",kind:"raf",angle:5*B,solid:.95,name:"Seramik raflar\u0131",text:"Ah\u015Fap ve \xE7elik raflarda seramik tabaklar, kitaplar ve kutular sergilenir."},{id:"k1-blok",kind:"blok",at:[2.05,.75],rot:.55,solid:.95,name:"Ta\u015F sergi blo\u011Fu",text:"Mermer bir blo\u011Fun \xFCst\xFCne ye\u015Fil bir dokuma serilmi\u015Ftir."},{id:"k1-sehpa",kind:"sehpa",at:[-1.75,.1],rot:.5,solid:.7,decor:!0,name:"Sehpa"},{id:"k1-manken",kind:"manken",at:[2.35,-2.95],rot:-.4,solid:.35,decor:!0,name:"Manken"}]},{n:2,name:"Sim\xFClasyon alan\u0131",plaster:!1,h:3.5,zemin:"parke",niches:[z(-30),z(24),z(136)],slabs:[],items:[{id:"k2-ekran",kind:"videoduvar",angle:80*B,r:4.55,name:"Hez\xE2rfen Ahmed \xC7elebi",text:"Evliya \xC7elebi\u2019ye g\xF6re Hez\xE2rfen Ahmed \xC7elebi 17. y\xFCzy\u0131lda kartal kanad\u0131na benzer kanatlarla Galata Kulesi\u2019nden atlay\u0131p \xDCsk\xFCdar\u2019a s\xFCz\xFCld\xFC. Olay\u0131 ba\u015Fka bir kaynak do\u011Frulamaz; bir efsane olarak anlat\u0131l\u0131r. Video duvar\u0131nda canland\u0131rmas\u0131 oynar."},{id:"k2-rasat",kind:"rasat",angle:172.5*B,name:"Rasathane d\xF6nemi",text:"16. y\xFCzy\u0131lda Takiy\xFCddin, III. Murad d\xF6neminde \u0130stanbul\u2019da bir rasathane kurdu. Kavisli masada usturlap, rubu tahtas\u0131 ve sekstant, arkas\u0131nda rasathaneyi g\xF6steren temsil\xEE bir minyat\xFCr yer al\u0131r. Kulenin bu d\xF6nemde g\xF6zlem i\xE7in kullan\u0131ld\u0131\u011F\u0131 iddia edilir; kesin de\u011Fildir."}]},{n:3,name:"S\xFCreli sergi alan\u0131",plaster:!1,h:3.5,zemin:"parke",niches:[z(-32,"kor",{depth:1.4}),z(68),z(118)],slabs:[],items:[{id:"k3-totem",kind:"totem",at:[0,.75],rot:Math.PI,solid:1,name:"Ge\xE7mi\u015Ften G\xFCn\xFCm\xFCze Galata Kulesi",text:"\u0130stanbul Kitapl\u0131\u011F\u0131 ar\u015Fivinden se\xE7ilen grav\xFCr ve foto\u011Fraflarla kulenin de\u011Fi\u015Fimi: Ceneviz d\xF6nemindeki k\xFClah, Osmanl\u0131 d\xF6neminde yang\u0131n g\xF6zetleme kulesi ve 1960\u2019lardaki onar\u0131m."},{id:"k3-gravur",kind:"izgara",angle:175*B,name:"Grav\xFCrler",text:'Tel \u0131zgaraya as\u0131l\u0131 grav\xFCrler Galata\u2019y\u0131 yabanc\u0131 gezginlerin g\xF6z\xFCnden g\xF6sterir. Aralar\u0131nda Eug\xE8ne Flandin\u2019in 1853 tarihli "Rue de Galata" resmi var; \xF6teki \xE7er\xE7eveler temsil\xEEdir.'},{id:"k3-tv",kind:"tv",angle:145*B,decor:!0,name:"Tan\u0131t\u0131m ekran\u0131"},{id:"k3-foto",kind:"askifoto",angle:14*B,name:"Eski g\xF6r\xFCnt\xFCler",text:"Tavandan tellerle as\u0131l\u0131 b\xFCy\xFCk siyah-beyaz g\xF6r\xFCnt\xFCler kuleyi ve \xE7evresini g\xF6sterir. (G\xF6r\xFCnt\xFCler temsil\xEEdir.)"}]},{n:4,name:"Galata ve surlar\u0131",plaster:!1,h:3.5,zemin:"parke",niches:[z(-34),z(90,"duvarresmi",{w:1.6,top:2.2}),z(172,"kemer",{depth:2.5})],slabs:[At(66,1.35),At(114,1.35),At(150,1.35),At(187,.95),At(28,1.9)],items:[{id:"k4-kitabe",kind:"kitabe",angle:150*B,name:"Ceneviz kitabeleri",text:"Galata surlar\u0131ndan gelen mermer kitabeler: \xFCstlerinde Ceneviz kalkanlar\u0131, Ceneviz podest\xE0lar\u0131n\u0131n armalar\u0131 ve Latince yaz\u0131tlar var. (Kabartmalar temsil\xEEdir.)"},{id:"k4-kitabe2",kind:"kitabe",angle:187*B,decor:!0,name:"Kitabe"},{id:"k4-amfora",kind:"amfora",angle:172*B,r:5.75,solid:.6,name:"Amforalar",text:"Tu\u011Fla tonozlu ni\u015Fte, siyah \xE7elik bir \xE7er\xE7eveye as\u0131l\u0131 be\u015F amfora. Amforalar zeytinya\u011F\u0131 ve \u015Farap ta\u015F\u0131mada kullan\u0131l\u0131rd\u0131."},{id:"k4-zincir",kind:"zincir",angle:Math.PI/2,r:4.3,name:"Hali\xE7 zinciri",text:"Bizans, Hali\xE7\u2019in a\u011Fz\u0131n\u0131 dev bir zincirle kapat\u0131rd\u0131. 1453\u2019te Fatih Sultan Mehmet gemileri karadan y\xFCr\xFCterek zinciri a\u015Ft\u0131. Sergide zincirden bir par\xE7a bulunur."},{id:"k4-harita",kind:"harita",angle:66*B,decor:!0,name:"Hali\xE7 haritas\u0131"},{id:"k4-metin",kind:"pano",angle:114*B,decor:!0,name:"Hali\xE7 Zinciri",text:"Hali\xE7\u2019in giri\u015Fi, Bizans d\xF6neminde Galata ile kar\u015F\u0131 k\u0131y\u0131 aras\u0131na gerilen bir zincirle kapat\u0131l\u0131rd\u0131. 1453 ku\u015Fatmas\u0131nda Osmanl\u0131 gemileri karadan y\xFCr\xFCt\xFClerek Hali\xE7\u2019e indirildi."},{id:"k4-dock",kind:"dock",angle:-8*B,solid:.75,name:"Docks et Ateliers kitabesi",text:'"Docks et Ateliers du Haut Bosphore, 20 D\xE9cembre 1912" yazan mermer kitabe: Bo\u011Faz\u2019daki bir tersane ve at\xF6lye \u015Firketinin kurulu\u015Funu anar.'},{id:"k4-pano",kind:"pano",angle:28*B,name:"Galata ve Ceneviz d\xF6nemi",text:"Galata, 1267\u2019den 1453\u2019e kadar Ceneviz kolonisiydi. Cenevizliler b\xF6lgeyi surlarla \xE7evirdi; kule bu surlar\u0131n en y\xFCksek noktas\u0131yd\u0131."}]},{n:5,name:"\u0130stanbul ve Galata",plaster:!1,h:3.5,zemin:"parke",niches:[z(-32),z(12,"yuvarlak"),z(56),z(100,"yuvarlak"),z(144),z(190,"yuvarlak")],slabs:[At(-10,.95,.75),At(34,.95,.75),At(78,.95,.75),At(122,.95,.75),At(167,.95,.75)],items:[{id:"k5-vitrin1",kind:"vitrin",angle:122*B,r:4.4,solid:.55,name:"S\u0131rl\u0131 k\xE2se ve tabaklar",text:"S\u0131rl\u0131 seramik k\xE2se ve tabaklar; ortadaki ye\u015Fil-kahve kaz\u0131ma bezeli k\xE2se, Bizans d\xF6neminin sgrafitto tekni\u011Fini g\xF6sterir. (Par\xE7alar temsil\xEEdir.)"},{id:"k5-vitrin2",kind:"vitrin",angle:78*B,r:4.4,solid:.55,name:"Bizans ve Ceneviz kaplar\u0131",text:"K\xFC\xE7\xFCk amfora, testi, ya\u011F kandilleri ve sikkeler: liman kentinin g\xFCnl\xFCk hayat\u0131ndan izler. (Par\xE7alar temsil\xEEdir.)"},{id:"k5-vitrin3",kind:"vitrin",angle:34*B,r:4.4,solid:.55,name:"Osmanl\u0131 d\xF6nemi",text:"\xC7i\xE7ek bezeli tabak, ibrik, kahve fincanlar\u0131 ve pi\u015Fmi\u015F toprak l\xFCleler (\xE7ubuk a\u011F\u0131zlar\u0131). Galata\u2019n\u0131n yan\u0131 ba\u015F\u0131ndaki Tophane, l\xFCle yap\u0131m\u0131yla \xFCnl\xFCyd\xFC. (Par\xE7alar temsil\xEEdir.)"},{id:"k5-vitrin4",kind:"vitrin",angle:-10*B,r:4.4,solid:.55,name:"Cam ve \xE7ini par\xE7alar\u0131",text:"Cam \u015Fi\u015Fe ve bardaklar, k\u0131r\u0131k duvar \xE7inileri ve bir \u015Famdan. (Par\xE7alar temsil\xEEdir.)"},{id:"k5-bank",kind:"bank",angle:205*B,r:3.35,rot:0,solid:.75,decor:!0,name:"Bank"}]},{n:6,name:"Ge\xE7i\u015F alan\u0131",plaster:!0,h:3.3,zemin:"parke",niches:[z(-30,"kemer",{depth:1.4}),z(15,"kemer",{depth:1.4}),z(60,"kemer",{depth:1.4}),z(120,"kemer",{depth:1.4}),z(165,"kemer",{depth:1.4})],slabs:[At(90,1.7,.4)],items:[{id:"k6-pano",kind:"pano",angle:90*B,name:"Yang\u0131n kulesi",text:"Osmanl\u0131 d\xF6neminde kule, \u0130stanbul\u2019da yang\u0131n g\xF6zetleme kulesi olarak kullan\u0131ld\u0131; 1794 ve 1831 yang\u0131nlar\u0131nda hasar g\xF6rd\xFC."+qi},{id:"k6-bank",kind:"bank",at:[2.3,1.9],rot:-.75,solid:.75,decor:!0,name:"Bank"},{id:"k6-bank2",kind:"bank",at:[-2.3,1.9],rot:.75,solid:.75,decor:!0,name:"Bank"}]},{n:7,name:"\u0130stanbul maketi",plaster:!0,h:4.4,zemin:"balik",niches:[-47,-22,3,28,53,78,103,128,153,178].map(nd),slabs:[],items:[{id:"k7-maket",kind:"maket",at:[.55,.75],solid:2,name:"\u0130stanbul maketi",text:"Pleksiglas perdeyle \xE7evrili b\xFCy\xFCk yuvarlak maket, tarihi yar\u0131maday\u0131, Hali\xE7\u2019i ve Galata\u2019y\u0131 g\xF6sterir. \xC7evresindeki dokunmatik ekranlarla yap\u0131lar se\xE7ilip tan\u0131t\u0131l\u0131r."},{id:"k7-sarmal",kind:"sarmal",angle:te.a,r:te.r,decor:!0,name:"Sarmal merdiven"},{id:"k7-durbun1",kind:"durbun",angle:28*B,r:4.95,solid:.25,decor:!0,name:"D\xFCrb\xFCn"},{id:"k7-durbun2",kind:"durbun",angle:78*B,r:4.95,solid:.25,decor:!0,name:"D\xFCrb\xFCn"},{id:"k7-durbun3",kind:"durbun",angle:128*B,r:4.95,solid:.25,decor:!0,name:"D\xFCrb\xFCn"},{id:"k7-bank1",kind:"bank",angle:53*B,r:4.35,solid:.7,decor:!0,name:"Bank"},{id:"k7-bank2",kind:"bank",angle:103*B,r:4.3,solid:.7,decor:!0,name:"Bank"}]},{n:8,name:"Seyir teras\u0131 salonu",plaster:!0,h:3.45,zemin:"balik",niches:[],slabs:[],items:[{id:"k8-sarmal",kind:"sarmal",angle:te.a,r:te.r,decor:!0,name:"Sarmal merdiven"},...[33.75,78.75,123.75,213.75].map((a,t)=>({id:`k8-bank${t}`,kind:"bank",angle:a*B,r:4.55,solid:.75,decor:!0,name:"Bank"}))]}],$i=a=>Zi.find(t=>t.n===a)??Zi[1],kp=[Math.cos(zn)*(Ki-Hn.mid),Math.sin(zn)*(Ki-Hn.mid)];function Wo(a){if(a.at)return a.at;let t=a.angle??0,e=a.r??(a.kind==="kapi"?Ki-.3:td);return[Math.cos(t)*e,Math.sin(t)*e]}var Xo=.32;var Lp={tx:-Math.sin(Yi),tz:Math.cos(Yi),cx:Math.cos(Yi)*Ho,cz:Math.sin(Yi)*Ho};var Yo=[Math.cos(te.a)*te.r,Math.sin(te.a)*te.r];var Ji={outerR:8.2,wall:3.75,height:66.9,terraceY:45},Np=Ji.outerR-Ji.wall,Gt={len:14,wid:6,h:4.2,eye:1.6},Up=[Gt.len/2-1.2,-Gt.len/2+2.2],Fp=[{id:"ha\xE7",name:"K\u0131rm\u0131z\u0131 ha\xE7l\u0131 kalkan",pos:[-Gt.wid/2+.02,2.3,2.4],normal:[1,0,0],text:"Beyaz zemin \xFCzerine k\u0131rm\u0131z\u0131 ha\xE7 Cenova\u2019n\u0131n simgesiydi. Galata 13.\u201315. y\xFCzy\u0131llarda bir Ceneviz kolonisiydi; kule 1348\u2019de bu koloninin surlar\u0131n\u0131n par\xE7as\u0131 olarak yap\u0131ld\u0131."},{id:"kule",name:"Kule i\u015Faretli kalkan",pos:[Gt.wid/2-.02,1.7,-1.6],normal:[-1,0,0],text:"Cenevizliler yap\u0131ya \u201CChristea Turris\u201D (\u0130sa Kulesi) ad\u0131n\u0131 verdi. Kule, daha \xF6nceki bir Bizans kulesinin yerine g\xF6zetleme ve savunma i\xE7in in\u015Fa edildi."},{id:"gemi",name:"Gemi i\u015Faretli kalkan",pos:[.9,2.6,-Gt.len/2+.02],normal:[0,0,1],text:"Galata\u2019n\u0131n g\xFCc\xFC denizden geliyordu: liman, Hali\xE7 ve Bo\u011Faz ticareti. 16. y\xFCzy\u0131lda ise kule, Kas\u0131mpa\u015Fa tersanesinde \xE7al\u0131\u015Ft\u0131r\u0131lan esirler i\xE7in zindan olarak kullan\u0131ld\u0131."}];var Bp={kind:"rect",minX:-Gt.wid/2+.4,maxX:Gt.wid/2-.4,minZ:-Gt.len/2+.4,maxZ:Gt.len/2-.4},Op=[-1.6,-Gt.len/2];var zs=6.55;var id=.5,Ko=Ji.terraceY+id;var qo=[-2.3,-1.2],Yp=Array.from({length:16},(a,t)=>(t-7.5)*Math.PI/8).filter(a=>a<qo[0]||a>qo[1]);var qp=zs-.4;var Kp=[Math.cos(zn)*(zs-Hn.mid),Math.sin(zn)*(zs-Hn.mid)],Zp=$i(8).items.filter(a=>a.solid).map(a=>{let[t,e]=Wo(a);return{x:t,z:e,r:a.solid+Xo}});var rd=1,Zo=a=>$i(a).h+Go,$o=new Map;{let a=rd-Zo(-1);for(let t of Zi)$o.set(t.n,a),a+=Zo(t.n)}var im=Ko-$o.get(8);var rm=Vo/15,sm=Math.PI*2;var fm=new G("#d9e6ef");var Lt=32,an=["yuru","yuruRahat","yuruYasli","yuruTelefon","dur","arkada","telefon","foto","bak","konus","dinle","otur","oturKonus","isaret","kaldir","indir"],on=a=>a.startsWith("yuru"),Qo={kaldir:["dur","foto"],indir:["telefon","dur"]},tl=a=>a in Qo,Ys=a=>(a=Math.max(0,Math.min(1,a)),a*a*(3-2*a)),Ie=[-1,0,1,2,3,2,2,5,6,7,8,9,10,0,0,13,14,15,16,17,18],Qi=Ie.length,Hs=.022,kt=Math.PI/180,Jo=Math.PI*2;function Vs(a,t){let e=a.length,n=0;for(;n<e&&a[n][0]<=t;)n++;let i=g=>{let m=(g%e+e)%e;return[a[m][0]+Math.floor(g/e),a[m][1]]},r=i(n-2),s=i(n-1),l=i(n),o=i(n+1),c=(t-s[0])/(l[0]-s[0]),u=l[0]-s[0],f=(l[1]-r[1])/(l[0]-r[0])*u,h=(o[1]-s[1])/(o[0]-s[0])*u,d=c*c,p=d*c;return(2*p-3*d+1)*s[1]+(p-2*d+c)*f+(-2*p+3*d)*l[1]+(p-d)*h}var sd=[[0,27],[.12,22],[.3,6],[.5,-12],[.62,-4],[.75,18],[.88,30]],ad=[[0,4],[.12,16],[.3,7],[.42,6],[.55,24],[.7,60],[.82,42],[.94,6]],od=[[0,18],[.07,1],[.15,0],[.38,0],[.5,-22],[.62,-52],[.74,-24],[.88,8]],he=(a,t,e)=>new v(a,t,e).normalize(),ji=(a,t,e)=>new v(e*Math.sin(t*kt),-Math.cos(a*kt)*Math.cos(t*kt),Math.sin(a*kt)*Math.cos(t*kt));function ld(a,t){let e=t*Jo,n=Math.sin(e)*.8,i={kalcaYaw:0,kalcaRoll:0,kay:0,gogus:[2+n,0,0],bas:[0,0,0],kol:[[2,9],[2,9]],onkol:[[14,4],[14,4]],el:[null,null],uyluk:[[1,4],[1,4]],diz:[2,2],ayak:[0,0],parmak:[0,0]};if(on(a)){let[s,l,o]=a==="yuru"?[1.18,1,3]:a==="yuruRahat"?[1.06,.7,2]:a==="yuruYasli"?[.84,.55,11]:[1,.6,5];for(let c of[0,1]){let u=(t+c*.5)%1,f=Math.cos(u*Jo);i.uyluk[c]=[Vs(sd,u)*s,1.5],i.diz[c]=Vs(ad,u)*(.45+.55*s),i.ayak[c]=Vs(od,u)*Math.min(1,s),i.parmak[c]=u>.38&&u<.64?i.ayak[c]*.25:i.ayak[c],i.kol[c]=[-19*f*l-2,8],i.onkol[c]=[-19*f*l+16+(1-f)*9*l,3]}if(i.kalcaYaw=-5*Math.cos(e)*s,i.kalcaRoll=2.4*Math.sin(e),i.kay=.014*Math.sin(e),i.gogus=[o,5.5*Math.cos(e)*s,-1.2*Math.sin(e)],i.bas=[a==="yuruYasli"?4:0,0,0],a==="yuruTelefon"&&(i.tel=[38,.6,-.03],i.bas=[24,-4,0]),a==="yuruYasli")for(let c of[0,1]){let u=c?-1:1;i.kol[c]=[-30,16],i.onkol[c]=he(-u*.78,-.5,-.34)}return i}let r=Math.sin(e);if(i.kay=.018+.006*r,i.kalcaRoll=-2.2,i.uyluk=[[1,3],[9,7]],i.diz=[1,14],i.ayak=[0,0],i.gogus=[1.5+n,2*r,1.6],i.bas=[2,7*Math.sin(e)+3*Math.sin(2*e),0],a==="arkada")for(let s of[0,1]){let l=s?-1:1;i.kol[s]=[-27,17],i.onkol[s]=he(-l*.8,-.5,-.32)}if(a==="telefon"&&(i.tel=[40,.56,-.03],i.bas=[27,-4+2*r,0],i.kol[0]=[4,9],i.onkol[0]=[18,2]),a==="foto"&&(i.tel=[12-r,.6,-.04],i.gogus=[-4,0,0],i.bas=[-11+r,0,0],i.kol[0]=[6,10],i.onkol[0]=[24,2]),a==="bak"&&(i.gogus=[-4+n,3*r,0],i.bas=[-27+3*r,6*Math.sin(e+1),0]),a==="isaret"){let s=Ys((t-.08)/.16)*(1-Ys((t-.74)/.18));i.kol[1]=[2+76*s,9+5*s],i.onkol[1]=[14+72*s,4+6*s],i.bas=[2-7*s,-6*s+4*r*(1-s),0],i.gogus=[1.5+n,-5*s,1.6]}if(a==="konus"){let s=Math.sin(3*e)*.5+Math.sin(2*e+1)*.5;i.kol[1]=[20+8*s,12],i.onkol[1]=he(.12-.2*s,.1+.28*s,.9),i.kol[0]=[8+4*Math.sin(2*e),10],i.onkol[0]=he(-.25,-.35+.2*Math.sin(3*e+2),.85),i.bas=[3+5*Math.sin(3*e),6*r,2*Math.sin(2*e)],i.gogus=[3,3*Math.sin(2*e),0]}if(a==="dinle"&&(i.bas=[4+5*Math.max(0,Math.sin(3*e)),4*r,4],i.kol[0]=[10,8],i.onkol[0]=he(-.6,.12,.72),i.kol[1]=[12,8],i.onkol[1]=he(.62,.02,.76)),a==="otur"||a==="oturKonus"){i.kay=0,i.kalcaRoll=0,i.uyluk=[[82,6],[83,8]],i.diz=[84,74],i.gogus=[4+n,2*r,0],i.bas=[5,10*r,0];for(let s of[0,1]){let l=s?-1:1;i.kol[s]=[24,10],i.onkol[s]=he(-l*.3,-.12,.94)}if(a==="oturKonus"){let s=Math.sin(3*e);i.kol[1]=[32+6*s,12],i.onkol[1]=he(.15,.35+.25*s,.86),i.bas=[3+5*Math.sin(2*e),8*r,0]}}return i}var cd=new v(0,.085,.1),qs=new v(1,0,0),el=new v(0,1,0),ud=new v(0,0,1),Gs=(a,t,e)=>new et().setFromAxisAngle(el,t*kt).multiply(new et().setFromAxisAngle(qs,a*kt)).multiply(new et().setFromAxisAngle(ud,e*kt)),Ws=a=>new v(a[0],a[1],a[2]),jo=(a,t)=>new et().setFromRotationMatrix(new D().makeBasis(a.clone().cross(t),a,t));function hd(a,t,e,n,i,r,s){let l=el.clone().addScaledVector(r,-r.y).normalize(),o=jo(l,r).multiply(jo(Ws(n[1]),Ws(n[2])).invert()),c=i.clone().sub(Ws(n[0]).applyQuaternion(o)),u=a[8].distanceTo(a[10]),f=a[10].distanceTo(a[12]),h=c.clone().sub(t),d=Math.min(h.length(),(u+f)*.995);h.normalize();let p=Math.max(-1,Math.min(1,(u*u+d*d-f*f)/(2*u*d))),g=new v(-.42,-1,-.15).applyQuaternion(e);g.addScaledVector(h,-g.dot(h)).normalize();let m=h.clone().multiplyScalar(p).addScaledVector(g,Math.sqrt(1-p*p)),y=h.clone().multiplyScalar(d).addScaledVector(m,-u).normalize(),x=(E,w,A)=>e.clone().multiply(new et().setFromUnitVectors(a[w].clone().sub(a[E]).normalize(),A.clone().applyQuaternion(e.clone().invert())));s[8]=x(8,10,m),s[10]=x(10,12,y),s[12]=o;let _=a[12].clone().sub(a[10]).normalize(),b=s[10].clone().invert().multiply(o),M=2*Math.atan2(new v(b.x,b.y,b.z).dot(_),b.w),S=Math.atan2(Math.sin(M),Math.cos(M));s[10].multiply(new et().setFromAxisAngle(_,S*.55))}function nl(a,t,e,n){let i=Qo[t];if(!i)return Xs(a,t,e,n);let r=Xs(a,i[0],0,n),s=Xs(a,i[1],0,n),l=Ys(e*Lt/(Lt-1)),o=a.map(f=>new v(f[0],f[1],f[2])),c=r.q.map((f,h)=>f.clone().slerp(s.q[h],l)),u=[r.p[0].clone().lerp(s.p[0],l).setY(0)];for(let f=1;f<Ie.length;f++)u[f]=o[f].clone().sub(o[Ie[f]]).applyQuaternion(c[Ie[f]]).add(u[Ie[f]]);return il(o,c,u)}function Xs(a,t,e,n){let i=a.map(h=>new v(h[0],h[1],h[2])),r=ld(t,e),s=[],l=[],o=(h,d,p)=>new et().setFromUnitVectors(i[d].clone().sub(i[h]).normalize(),p.clone().normalize()),c=Gs(r.gogus[0],r.gogus[1],r.gogus[2]),u=Gs(t.startsWith("otur")?-4:r.gogus[0]*.25,r.kalcaYaw,r.kalcaRoll);s[0]=u,s[1]=u.clone().slerp(c,.5),s[2]=c;let f=Gs(r.bas[0],r.bas[1],r.bas[2]);s[3]=c.clone().slerp(f,.45),s[4]=f;for(let h of[0,1]){let d=h?-1:1,p=ji(r.kol[h][0],r.kol[h][1],d),g=r.onkol[h],m=g instanceof v?g:ji(g[0],g[1],d),y=r.el[h];s[5+h]=c,s[7+h]=c.clone().multiply(o(7+h,9+h,p)),s[9+h]=c.clone().multiply(o(9+h,11+h,m)),s[11+h]=y?c.clone().multiply(o(9+h,11+h,y)):s[9+h];let x=r.uyluk[h];s[13+h]=o(13+h,15+h,ji(x[0],x[1],d)),s[15+h]=o(15+h,17+h,ji(x[0]-r.diz[h],x[1]*.6,d)),s[17+h]=new et().setFromAxisAngle(qs,-r.ayak[h]*kt),s[19+h]=new et().setFromAxisAngle(qs,-r.parmak[h]*kt)}l[0]=new v(r.kay,0,i[0].z);for(let h=1;h<Ie.length;h++){let d=Ie[h];if(h===9&&n&&r.tel){let p=l[4].clone().add(cd.clone().applyQuaternion(f)),[g,m,y]=r.tel,x=m*(i[8].distanceTo(i[10])+i[10].distanceTo(i[12])),_=new v(y,-Math.sin(g*kt)*x,Math.cos(g*kt)*x);hd(i,l[8],c,n,p.clone().add(_),_.clone().normalize().negate(),s)}l[h]=i[h].clone().sub(i[d]).applyQuaternion(s[d]).add(l[d])}return il(i,s,l)}function il(a,t,e){let n=1/0,i=new v;for(let r of[0,1]){let s=17+r,l=19+r;n=Math.min(n,i.set(0,-Hs-a[s].y,-.045).applyQuaternion(t[s]).add(e[s]).y,i.set(0,-Hs-a[l].y,0).applyQuaternion(t[s]).add(e[l]).y,i.set(0,-Hs-a[l].y,.05).applyQuaternion(t[l]).add(e[l]).y)}for(let r of e)r.y-=n;return{q:t,p:e,taban:n}}function rl(a,t){let e=n=>nl(a,t,n).p[17].z;return(e(.14)-e(.36))/.22}function sl(a,t,e){let n=new D,i=new v(1,1,1),r=new v,s=Qi*3*4;an.forEach((l,o)=>{for(let c=0;c<Lt;c++){let{q:u,p:f}=nl(a,l,c/Lt,e),h=(o*Lt+c)*s;for(let d=0;d<Qi;d++){r.set(-a[d][0],-a[d][1],-a[d][2]).applyQuaternion(u[d]).add(f[d]),n.compose(r,u[d],i);let p=n.elements,g=h+d*12;for(let m=0;m<3;m++)for(let y=0;y<4;y++)t(g+m*4+y,p[y*4+m])}}})}var al=1/15e3;function ol(a){let t=new DataView(a).getUint32(0,!0),e=JSON.parse(new TextDecoder().decode(new Uint8Array(a,4,t))),n=4+t,i=(r,s)=>{let l=new r(a,n,s);return n+=Math.ceil(s*r.BYTES_PER_ELEMENT/4)*4,l};return{kemik:e.kemik,boy:e.boy,tel:e.tel,duzey:e.lod.map(([r,s])=>({pos:i(Int16Array,r*4),nor:i(Int8Array,r*4),uv:i(Uint16Array,r*2),kemik:i(Uint8Array,r*4),agirlik:i(Uint8Array,r*4),index:i(Uint16Array,s)}))}}var Dt=[{kadin:!1},{kadin:!1},{kadin:!0},{kadin:!0,uzun:!0},{kadin:!1},{kadin:!0,uzun:!0},{kadin:!1,yasli:!0},{kadin:!0,yasli:!0,uzun:!0},{kadin:!1},{kadin:!0,uzun:!0},{kadin:!1,cocuk:!0},{kadin:!0,cocuk:!0}],Ks=[15251350,14262652,13209451,15780010,12090714,14659210,10118469],Zs=[1905938,3022872,4599839,7031340,1183502,9069112],$s=[10197139,12170928,7828334],nr=[2834275,9187124,4156242,13483935,4013892,11879994,15130834,7047078,13074258,2369067,8018578,14200394,3110016,15855592,9719914,6713930,11123915,5522234],Js=[2767447,4085112,2303274,7232584,7633021,3227738,10128500,4934995],js=[2761504,5913384,14999768,1776413,8014640,9407364],Qs=[9383738,2379898,13481356,3960405,8014456,7307071,3752526,14734016,3112840],ta=a=>()=>{a|=0,a=a+1831565813|0;let t=Math.imul(a^a>>>15,1|a);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},Vn=()=>({x:0,y:0,z:0,yaw:0,yol:0,klip:"dur",faz:0,klip2:"dur",yol2:0,faz2:0,pay:0}),ke=.6,ll=.45,tr=.75,fl=(a,t)=>a/t+ke;function fd(a,t,e){let n=t/(e-ke),i=n/ke;if(t<n*ke){let r=a/e;return t*r*r*(3-2*r)}return a<ke?i*a*a/2:a<e-ke?n*(a-ke/2):t-i*(e-a)**2/2}var er=a=>(a=Math.max(0,Math.min(1,a)),a*a*(3-2*a)),cl=a=>Math.atan2(Math.sin(a),Math.cos(a));function ea(a,t,e){let n=[],i=a.length;return a.forEach((r,s)=>{let l={x0:r.x,z0:r.z,y0:r.y??0,x1:r.x,z1:r.z,y1:r.y??0,yaw0:r.yaw,yaw1:r.yaw,s0:0,s1:0,don:0};for(let u of r.yap)n.push({...l,...u});let o=a[(s+1)%i],c=Math.hypot(o.x-r.x,o.z-r.z);i>1&&c>.05&&n.push({...l,klip:e,sure:fl(c,t),x1:o.x,z1:o.z,y1:o.y??0,yaw1:o.yaw,s1:c})}),dl(n)}function na(a,t,e,n){let i=[],r={x0:0,z0:0,y0:0,x1:0,z1:0,y1:0,yaw0:0,yaw1:0},s=[...n].sort((l,o)=>l.s-o.s);return s.forEach((l,o)=>{for(let u of l.yap)i.push({...r,...u,s0:l.s,s1:l.s,don:l.don});let c=o+1<s.length?s[o+1].s:s[0].s+2*a;i.push({...r,klip:e,sure:fl(c-l.s,t),s0:l.s,s1:c,don:0})}),dl(i)}function dl(a){let t=[],e=0;for(let n of a)t.push(e),e+=n.sure;return{isler:a,bas:t,T:e}}var Gn={foto:a=>[{klip:"dur",sure:1+a()*2},{klip:"kaldir",sure:1.1},{klip:"foto",sure:2.6+a()*2.4},{klip:"telefon",sure:1.8+a()*1.6},{klip:"indir",sure:.9},{klip:"bak",sure:1.6+a()*2}],bak:a=>[{klip:"bak",sure:3+a()*3},{klip:"dur",sure:1.5+a()*2}],goster:a=>[{klip:"dur",sure:1+a()*2},{klip:"isaret",sure:3.4+a()*1.4},{klip:"bak",sure:2+a()*2}],elArkada:a=>[{klip:"arkada",sure:4+a()*3},{klip:"bak",sure:2+a()*2}],mesaj:a=>[{klip:"dur",sure:1.5+a()*2},{klip:"indir",sure:1,ters:!0},{klip:"telefon",sure:4+a()*4},{klip:"indir",sure:.9}]},ir=a=>a==="foto"||a==="mesaj";function ul(a,t,e){let{pts:n,cum:i,L:r,ys:s}=a.yol,l=(t%(2*r)+2*r)%(2*r),o=l>r,c=o?2*r-l:l,u=(_,b=!1)=>{_=Math.min(Math.max(_,0),r);let M=1;for(;M<i.length-1&&i[M]<_;)M++;let S=(_-i[M-1])/(i[M]-i[M-1]||1);return b?[s[M-1]+(s[M]-s[M-1])*S,0]:[n[M-1][0]+(n[M][0]-n[M-1][0])*S,n[M-1][1]+(n[M][1]-n[M-1][1])*S]},f=u(c-.9),h=u(c+.9),d=u(c),p=Math.atan2(h[0]-f[0],h[1]-f[1]),g=.7,m=Math.min(l,Math.abs(l-r),2*r-l),y=o?Math.PI:0;if(m<g){let _=Math.abs(l-r)===m,b=_?(l-r)/g:l<r?l/g:(l-2*r)/g,M=.5+.5*Math.sin(b*Math.PI/2);y=_?Math.PI*M:Math.PI+Math.PI*M}e.yaw=p+y,e.yol=t;let x=a.yan??0;e.x=(f[0]+h[0]+2*d[0])/4+Math.cos(p)*x,e.z=(f[1]+h[1]+2*d[1])/4-Math.sin(p)*x,s&&(e.y=u(c,!0)[0])}var pl=(a,t)=>t/(5.5+a.faz%1*2)+a.faz,hl=(a,t,e,n)=>tl(t.klip)?.96875*(t.ters?1-e/t.sure:e/t.sure):t.klip==="isaret"?Math.min(.999,e/t.sure):pl(a,n);function Wn(a,t,e){if(e.x=a.x,e.y=0,e.z=a.z,e.yaw=a.yaw,e.yol=0,e.klip=a.klip,e.pay=0,e.faz=pl(a,t),a.prog){let{isler:n,bas:i,T:r}=a.prog,s=((t+(a.yol?a.faz/Math.abs(a.hiz):a.faz*r))%r+r)%r,l=n.length-1;for(;l>0&&i[l]>s;)l--;let o=n[l],c=n[(l+n.length-1)%n.length],u=s-i[l],f=on(o.klip),h=f?fd(u,o.s1-o.s0,o.sure):0;if(e.klip=o.klip,e.faz=hl(a,o,u,t),a.yol){ul(a,o.s0+h,e);let d=m=>on(m.klip)?0:m.don,p=d(c),g=d(o);e.yaw+=p+(g-p)*er(u/tr)}else{let d=f?h/(o.s1-o.s0):0;if(e.x=o.x0+(o.x1-o.x0)*d,e.y=o.y0+(o.y1-o.y0)*d,e.z=o.z0+(o.z1-o.z0)*d,e.yol=h,e.yaw=o.yaw0,f){let p=Math.atan2(o.x1-o.x0,o.z1-o.z0);e.yaw+=cl(p-o.yaw0)*er(u/tr),e.yaw+=cl(o.yaw1-p)*er((u-o.sure+tr)/tr)}}u<ll&&c.klip!==o.klip&&(e.pay=1-er(u/ll),e.klip2=c.klip,e.yol2=a.yol?c.s1:c.s1-c.s0,e.faz2=hl(a,c,c.sure,t))}else if(a.rho){let n=a.faz+t*a.hiz/a.rho;e.x=Math.cos(n)*a.rho,e.z=Math.sin(n)*a.rho,e.yaw=Math.atan2(-Math.sin(n),Math.cos(n))+(a.hiz<0?Math.PI:0),e.yol=t*Math.abs(a.hiz)+a.faz}else a.yol&&ul(a,t*a.hiz+a.faz,e);return e}var ml=[["geruze","Geruze","butik","hendek",43.4,1,"B\xFCy\xFCk Hendek Cad. No: 4"],["medi-hediyelik","Medi Hediyelik","hediyelik","hendek",48.2,1,"B\xFCy\xFCk Hendek Cad. No: 4D"],["muma-aksesuar-galata","Muma Aksesuar Galata","taki","hendek",53,1,"B\xFCy\xFCk Hendek Cad. No: 4"],["louvell","Louvell","kafe","hendek",57.8,1,"B\xFCy\xFCk Hendek Cad. No: 4-C"],["rodinya-galata","Rodinya Galata","kafe","hendek",62.6,1,"B\xFCy\xFCk Hendek Cad. No: 4-b"],["asmalimescit-sanat-galerisi","Asmal\u0131mescit Sanat Galerisi","galeri","hendek",67.4,1,"B\xFCy\xFCk Hendek Cad. No: 4/1"],["maddie-s-cucina","Maddie's Cucina","restoran","hendek",72.2,1,"B\xFCy\xFCk Hendek Cad. No: 6A"],["kahve-limani-galata","Kahve Liman\u0131 Galata","kafe","hendek",77,1,"\u015Eahkulu Sok. No: 6A"],["rose-papillon","Rose Papillon","kafe","hendek",81.8,1,"B\xFCy\xFCk Hendek Cad. No: 8"],["yesil-rize-bufe","Ye\u015Fil Rize B\xFCfe","bufe","hendek",86.6,1,""],["milota-cafe","Milota Cafe","kafe","hendek",91.4,1,"B\xFCy\xFCk Hendek Cad. No: 12/A"],["sirin-firin","\u015Eirin F\u0131r\u0131n","firin","hendek",96.2,1,"B\xFCy\xFCk Hendek Cad. No: 16/A"],["nata-lisboa","Nata Lisboa","firin","hendek",101,1,""],["hezarfen-galata","Hezarfen Galata","kafe","hendek",49,-1,"B\xFCy\xFCk Hendek Cad. No: 11"],["vaa-coffee-galata","VAA Coffee Galata","kafe","hendek",55.4,-1,"B\xFCy\xFCk Hendek Cad."],["birinciler-elektrik","Birinciler Elektrik","elektrik","hendek",60.2,-1,"B\xFCy\xFCk Hendek Cad. No: 15/504"],["gallant-galata","Gallant Galata","kafe","hendek",65,-1,"B\xFCy\xFCk Hendek Cad. No: 15 /A"],["emir-elektromarket","Emir Elektromarket","elektrik","hendek",69.8,-1,"B\xFCy\xFCk Hendek Cad. No: 15/101 Kule \u0130\u015F Merkezi"],["migros-jet","Migros Jet","market","hendek",77,-1,"B\xFCy\xFCk Hendek Cad. No: 17"],["espressolab","Espressolab","kafe","hendek",81.8,-1,"B\xFCy\xFCk Hendek Cad. No: 9"],["viyana-kahvesi-galata","Viyana Kahvesi Galata","kafe","hendek",86.6,-1,"B\xFCy\xFCk Hendek Cad. No: 19/A"],["galiva-coffee-desserts","Galiva Coffee & Desserts","kafe","hendek",91.4,-1,"B\xFCy\xFCk Hendek Cad. No: 19/B"],["galata-kebapcisi","Galata Kebap\xE7\u0131s\u0131","restoran","hendek",96.2,-1,"B\xFCy\xFCk Hendek Cad."],["wuuxcoffee","WuuxCoffee","kafe","hendek",101,-1,"B\xFCy\xFCk Hendek Cad. No: 27/A"],["tower-pub","Tower Pub","bar","kule-sokak",26.4,1,"Galata Kulesi Sok. No: 4"],["erit-art-gallery","Erit Art Gallery","galeri","kule-sokak",31.2,1,"Galata Kulesi Sok. No: 6"],["imagine-kuafor","Imagine Kuaf\xF6r","kuafor","kule-sokak",36,1,"Galata Kulesi Sok. No: 6"],["lagalugacilar","Lagalugac\u0131lar","atolye","kule-sokak",40.8,1,"Galata Kulesi Sok. No: 8 No: 5"],["nardis-jazz-club","Nardis Jazz Club","bar","kule-sokak",45.6,1,"Galata Kulesi Sok. No: 8"],["ayla-bridal","Ayla Bridal","butik","kule-sokak",50.4,1,"Galata Kulesi Sok. No: 6"],["i-guru-cafe","I Guru Cafe","kafe","kule-sokak",55.2,1,"Galata Kulesi Sok. No: 10"],["nola-restaurant-istanbul","Nola Restaurant Istanbul","restoran","kule-sokak",60,1,"Galata Kulesi Sok. No: 10"],["il-cortile","Il Cortile","restoran","kule-sokak",81.2,1,"Galata Kulesi Sok. No: 14"],["ecole-st-pierre-hotel","Ecole St. Pierre Hotel","otel","kule-sokak",86,1,"Galata Kulesi Sok. No: 14"],["foot-therapy-galata","Foot Therapy Galata","kuafor","kule-sokak",26.4,-1,"Galata Kulesi Sok. No: 3"],["galata-iletisim","Galata \u0130leti\u015Fim","iletisim","kule-sokak",31.2,-1,"Galata Kulesi Sok. No: 3/C"],["ask-art-gallery","A\u015Fk Art Gallery","galeri","kule-sokak",36,-1,"Galata Kulesi Sok. No: 3"],["karma-atolye","Karma At\xF6lye","hediyelik","kule-sokak",40.8,-1,""],["dita-optik-lens","Dita Optik Lens","optik","kule-sokak",51.7,-1,"Galata Kulesi Sok. No: 9B"],["ilkay-jewelry","\u0130lkay Jewelry","taki","camekan",26.4,1,"Camekan Sok. No: 4B"],["otantik-cafe","Otantik Cafe","kafe","camekan",31.2,1,"Camekan Sok. No: 4"],["soul-of-anatolia","Soul of Anatolia","hediyelik","camekan",44.8,1,"Camekan Sok. No: 4J"],["linbutik-galata","Linbutik Galata","butik","camekan",50.7,1,"Camekan Sok. No: 4G"],["laroza-cafe","Lar\xF6za Cafe","kafe","camekan",57.2,1,"Camekan Sok. No: 10"],["f-b-culture","F&B Culture","kafe","camekan",62,1,"Camekan Sok. No: 6"],["we-handmade","We Handmade","hediyelik","camekan",66.8,1,"Camekan Sok. No: 10"],["galata-kebab-house","Galata Kebab House","restoran","camekan",71.6,1,"Camekan Sok. No: 10"],["atelier-du-francais","Atelier du Fran\xE7ais","galeri","camekan",76.4,1,"Camekan Sok. No: 10"],["lialucine","Lialucine","taki","camekan",81.2,1,"Camekan Sok. No: 4E"],["galata-konak-cafe","Galata Konak Cafe","kafe","camekan",86,1,"Hac\u0131 Ali Sok. No: 2"],["artena","Artena","taki","camekan",26.4,-1,"Camekan Sok. No: 1"],["dega-cam-sanat-atolyesi","Dega Cam Sanat At\xF6lyesi","cam","camekan",35.8,-1,"Camekan Sok. No: 1/C"],["pepo-s-galata","Pepo's Galata","restoran","camekan",40.6,-1,"Camekan Sok. No: 1/d"],["kaft","Kaft","butik","camekan",49.4,-1,""],["galata-leather","Galata Leather","deri","camekan",54.2,-1,"Camekan Sok. No: 3/B"],["oyalida-yazma","Oyal\u0131da Yazma","dokuma","camekan",59,-1,"Camekan Sok. No: 7"],["cafe-de-galata","Cafe De Galata","kafe","camekan",63.8,-1,"Camekan Sok. No: 7"],["mahal-art-galata","Mahal Art Galata","galeri","camekan",68.6,-1,"Camekan Sok. No: 5"],["postane","Postane","kafe","camekan",73.6,-1,"Camekan Sok. No: 9"],["eftalya-store","Eftalya Store","butik","camekan",86,-1,"Hac\u0131 Ali Sok. No: 3/A"],["gala-kokorec","Gala Kokore\xE7","bufe","yuksek-kaldirim",43,1,""],["art-nouveau-galata","Art Nouveau Galata","otel","yuksek-kaldirim",47.8,1,"Y\xFCksek Kald\u0131r\u0131m Cad. No: 4"],["galata-pilavcisi","Galata Pilavc\u0131s\u0131","restoran","yuksek-kaldirim",52.6,1,"Y\xFCksek Kald\u0131r\u0131m Cad. No: 5"],["ipek-klise","\u0130pek Kli\u015Fe","atolye","yuksek-kaldirim",57.4,1,""],["tarihi-eminonu-midyecisi","Tarihi Emin\xF6n\xFC Midyecisi","bufe","yuksek-kaldirim",62.2,1,"Y\xFCksek Kald\u0131r\u0131m Cad. No: 14"],["cashmere-house","Cashmere House","dokuma","yuksek-kaldirim",67,1,""],["lampistan","Lampistan","lamba","yuksek-kaldirim",71.8,1,"Y\xFCksek Kald\u0131r\u0131m Cad. No: 1/A"],["oses-cig-kofte","Oses \xC7i\u011F K\xF6fte","bufe","yuksek-kaldirim",76.6,1,""],["galata-lily-cafe","Galata Lily Cafe","kafe","yuksek-kaldirim",81.4,1,"L\xFCleci Hendek Cad. No: 69/A"],["cesme-art-cafe","\xC7e\u015Fme Art Cafe","kafe","yuksek-kaldirim",86.2,1,"L\xFCleci Hendek Cad. No: 76/A"],["eleni-vintage","Eleni Vintage","antika","yuksek-kaldirim",91,1,"L\xFCleci Hendek Cad. No: 67 / A"],["kubilay-muzik-galata","Kubilay M\xFCzik Galata","muzik","yuksek-kaldirim",43,-1,"\u015Eahkap\u0131s\u0131 Sok. No: 1"],["simge-muzik-aletleri","Simge M\xFCzik Aletleri","muzik","yuksek-kaldirim",47.8,-1,"Galip Dede Cad."],["mua-cafe","Mua' Cafe","kafe","yuksek-kaldirim",52.6,-1,"Galip Dede Cad. No: 105A"],["the-gate-1341","The Gate 1341","bar","yuksek-kaldirim",57.4,-1,"Galip Dede Cad. No: 103/B"],["ekrem-ozkarpat-gitar-atolyesi","Ekrem \xD6zkarpat Gitar At\xF6lyesi","muzik","yuksek-kaldirim",62.2,-1,"Galip Dede Cad. No: 103"],["mooshu-co","Mooshu.co","butik","yuksek-kaldirim",67,-1,"Galip Dede Cad. No: 105"],["pop-up-coffee","Pop Up Coffee","kafe","yuksek-kaldirim",71.8,-1,"Galip Dede Cad. No: 105 b"],["galata-pop-up-store","Galata Pop Up Store","butik","yuksek-kaldirim",76.6,-1,"Galip Dede Cad. No: 105"],["mr-frog-s-record-store","Mr. Frog's Record Store","plak","yuksek-kaldirim",81.4,-1,"Galip Dede Cad. No: 103/A"],["espas-kitap","Espas Kitap","kitap","yuksek-kaldirim",86.2,-1,"Tatar Beyi Sok. No: 4"],["art-smyrna","Art Smyrna","restoran","yuksek-kaldirim",91,-1,"Tatar Beyi Sok. No: 3"],["soz-muzik-aletleri","S\xF6z M\xFCzik Aletleri","muzik","galip-dede",35.4,1,"Galip Dede Cad. No: 76B"],["turkcell-iletisim-merkezi","Turkcell \u0130leti\u015Fim Merkezi","iletisim","galip-dede",40.2,1,""],["greatness-cafe","Greatness Cafe","kafe","galip-dede",45,1,""],["luxus-galata","Luxus Galata","kuafor","galip-dede",49.8,1,"Galip Dede Cad. No: 97"],["tower-shop","Tower Shop","hediyelik","galip-dede",54.6,1,"Y\xFCksek Kald\u0131r\u0131m Cad. No: 23/B"],["atlas-zimpara","Atlas Z\u0131mpara","atolye","galip-dede",59.4,1,"Galip Dede Cad. No: 99"],["gratis","Gratis","kozmetik","galip-dede",64.2,1,""],["kolay-cerceve","Kolay \xC7er\xE7eve","galeri","galip-dede",69,1,"Galip Dede Cad. No: 97A"],["yasemin-ozeri","Yasemin \xD6zeri","butik","galip-dede",73.8,1,"Galip Dede Cad. No: 93/B"],["amant-turc","Amant Turc","galeri","galip-dede",78.6,1,"Galip Dede Cad. No: 97A"],["galati-grand-bazaar","Galati Grand Bazaar","hediyelik","galip-dede",83.4,1,"Galip Dede Cad. No: 95"],["star-bufe","Star B\xFCfe","bufe","galip-dede",88.2,1,"Serdar-\u0131 Ekrem Cad. No: 2/A"],["aktas-sound","Akta\u015F Sound","muzik","galip-dede",93,1,"\u015Eahkap\u0131s\u0131 Sok. No: 6"],["sofie","SOFIE","butik","galip-dede",43.4,-1,"Galip Dede Cad. No: 93/B"],["egono-galata","Egono Galata","kafe","galip-dede",48.2,-1,"\u015Eahkap\u0131s\u0131 Sok. No: 2/C"],["guney-restaurant","G\xFCney Restaurant","restoran","galip-dede",53,-1,"\u015Eahkap\u0131s\u0131 Sok. No: 2"],["galista-restaurant-bar","Galista Restaurant Bar","restoran","galip-dede",57.8,-1,"\u015Eahkap\u0131s\u0131 Sok. No: 2"],["hafiz-mustafa","Haf\u0131z Mustafa","tatli","galip-dede",62.6,-1,"\u015Eahkap\u0131s\u0131 Sok. No: 2"],["tadim-bufe","Tad\u0131m B\xFCfe","bufe","galip-dede",67.4,-1,"Galip Dede Cad. No: 74"],["maza-accessories","Maza Accessories","taki","galip-dede",72.2,-1,"Serdar-i Ekrem Cad. No: 1"],["galata-70-leather","Galata 70 Leather","deri","galip-dede",77,-1,"Galip Dede Cad. No: 70"],["galata-towels","Galata Towels","dokuma","galip-dede",81.8,-1,"Galip Dede Cad. No: 60"],["mundo-novo-coffee","Mundo Novo Coffee","kafe","galip-dede",86.6,-1,"Serdar-\u0131 Ekrem Cad. No: 1"],["world-house-hotel","World House Hotel","otel","galip-dede",91.4,-1,"Galip Dede Cad. No: 85/A"],["an-bu-an","An Bu An","hediyelik","galip-dede",96.2,-1,"Serdar-\u0131 Ekrem Cad. No: 10a"],["public-vintage","Public Vintage","antika","galip-dede",101,-1,""],["petek-bufe","Petek B\xFCfe","bufe","meydan",338,1,"B\xFCy\xFCk Hendek Cad. No: 7A"],["lavazza","Lavazza","kafe","meydan",351,1,""],["kule-durum","Kule D\xFCr\xFCm","bufe","meydan",4,1,"Galip Dede Cad. No: 60"],["saltbae-burger","Saltbae Burger","restoran","meydan",24,1,"\u015Eahkap\u0131s\u0131 Sok."],["cafe-gundogdu","Cafe G\xFCndo\u011Fdu","kafe","meydan",117,1,""],["bendis-galata","Bendis Galata","taki","meydan",138,1,"Camekan Sok. No: 2/C"],["kule-balik","Kule Bal\u0131k","restoran","meydan",173,1,"Galata Kulesi Sok."],["ritim-galata","Ritim Galata","bar","meydan",186,1,"Galata Kulesi Sok. No: 3"],["baklava-by-galata","Baklava by Galata","tatli","meydan",199,1,"Galata Kulesi Sok. No: 4a"],["gocmen-artisan-bakery","G\xF6\xE7men Artisan Bakery","firin","meydan",231,1,"Galata Kulesi Sok. No: 2/A"],["sinek-store","Sinek Store","butik","meydan",244,1,"Kule \xC7\u0131kmaz\u0131"],["merida-coffee","M\xE9rida Coffee","kafe","meydan",274,1,""],["sensus-wine-boutique","Sensus Wine Boutique","sarap","meydan",288,1,"B\xFCy\xFCk Hendek Cad. No: 5"],["anemon-galata","Anemon Galata","otel","meydan",302,1,"B\xFCy\xFCk Hendek Cad. No: 5"]];var ia=a=>{let t=a*Math.PI/180;return[Math.sin(t),-Math.cos(t)]},xl=[{id:"galip-dede",name:"Galip Dede Caddesi",bearing:45,width:7,length:105,note:"\u015Eahkap\u0131s\u0131 Soka\u011F\u0131\u2019ndan ge\xE7ilen, T\xFCnel\u2019e \xE7\u0131kan, m\xFCzik aleti d\xFCkk\xE2nlar\u0131yla bilinen yoku\u015F"},{id:"yuksek-kaldirim",name:"Y\xFCksek Kald\u0131r\u0131m Caddesi",bearing:100,width:7,length:95,note:"Karak\xF6y\u2019e inen dik yoku\u015F ve L\xFCleci Hendek y\xF6n\xFC"},{id:"camekan",name:"Camekan Soka\u011F\u0131",bearing:158,width:6,length:90,note:"Kuleden g\xFCneye inen, kafe ve at\xF6lyelerle dolu dar sokak"},{id:"kule-sokak",name:"Galata Kulesi Soka\u011F\u0131",bearing:215,width:7,length:90,note:"Bankalar Caddesi\u2019ne inen sokak"},{id:"hendek",name:"B\xFCy\xFCk Hendek Caddesi",bearing:321,width:8,length:105,note:"\u015Ei\u015Fhane y\xF6n\xFCne giden cadde"}],yl=a=>xl.find(t=>t.id===a);function _l(a,t,e){let[n,i]=ia(a.bearing);return[n*t-i*e,i*t+n*e]}var bm=(()=>{let a=yl("kule-sokak"),[t,e]=_l(a,40,0);return{x:t,z:e,yaw:Math.atan2(t,e)}})(),dd={kafe:"Kafe",restoran:"Restoran",bar:"Bar",bufe:"B\xFCfe",firin:"F\u0131r\u0131n ve pastane",tatli:"Tatl\u0131c\u0131",sarap:"\u015Earap evi",market:"Market",kozmetik:"Kozmetik ve bak\u0131m",otel:"Otel",butik:"Butik",dokuma:"Dokuma ve tekstil",deri:"Deri ma\u011Fazas\u0131",taki:"Tak\u0131 ve aksesuar",hediyelik:"Hediyelik e\u015Fya",galeri:"Sanat galerisi",cam:"Cam sanat\u0131 at\xF6lyesi",lamba:"Lamba ve ayd\u0131nlatma",muzik:"M\xFCzik aletleri",plak:"Plak\xE7\u0131",kitap:"Kitabevi",antika:"Vintage ve ikinci el",optik:"Optik",kuafor:"G\xFCzellik ve bak\u0131m",iletisim:"\u0130leti\u015Fim",elektrik:"Elektrik malzemesi",atolye:"At\xF6lye"},pd={title:"Overture Maps \u2014 Places",url:"https://docs.overturemaps.org/guides/places/"},gl={muzik:"Galip Dede Caddesi ve \xE7evresi, vitrinleri ud, ba\u011Flama ve gitarla dolu d\xFCkk\xE2nlar\u0131yla bilinir.",tatli:"Baklava, ince yufkalar\u0131n aras\u0131na f\u0131st\u0131k ya da ceviz konup \u015Ferbetlenerek yap\u0131l\u0131r."},md=ml.map(([a,t,e,n,i,r,s])=>({id:a,kind:e,name:t,sign:t,street:n,s:i,side:r,source:pd,text:`${dd[e]}.${s?` Adresi: ${s}.`:""}${gl[e]?" "+gl[e]:""} Ad\u0131 ve yeri haritadan al\u0131nd\u0131; vitrini temsil\xEEdir.`})),vl=[{id:"kahve",kind:"kahve",name:"Ceneviz Cafe",sign:"Ceneviz Cafe",street:"meydan",s:74,side:1,text:"F\u0131r\xE7ac\u0131 Sokak No: 4\u2019te, kulenin dibinde. Oyunda masalar\u0131na oturup \xE7ay ya da kahve i\xE7ebilirsin. T\xFCrk kahvesi k\xFClt\xFCr\xFC 2013\u2019te UNESCO Somut Olmayan K\xFClt\xFCrel Miras listesine girdi. Cephesi ve masalar\u0131 temsil\xEEdir.",source:{title:"UNESCO \u2014 Turkish coffee culture and tradition",url:"https://ich.unesco.org/en/RL/turkish-coffee-culture-and-tradition-00645"}},{id:"simit",kind:"simit",name:"Simit arabas\u0131",sign:"S\u0130M\u0130T",street:"meydan",s:259,side:1,text:"Susaml\u0131 simit \u0130stanbul sokaklar\u0131n\u0131n en tan\u0131d\u0131k yiyece\u011Fidir; seyyar caml\u0131 arabalarda sat\u0131l\u0131r. Kule meydan\u0131nda da sabahtan ak\u015Fama simit\xE7i bulunur.",source:{title:"Wikipedia \u2014 Simit",url:"https://en.wikipedia.org/wiki/Simit"}},{id:"mevlevihane",kind:"mevlevihane",name:"Galata Mevlev\xEEhanesi kap\u0131s\u0131",sign:"GALATA MEVLEV\xCEHANES\u0130",street:"galip-dede",s:100.5,side:1,text:"\u0130stanbul\u2019un ilk Mevlev\xEEhanesi 1491\u2019de kuruldu; bug\xFCn m\xFCzedir ve sem\xE2 t\xF6renleriyle bilinir. Ger\xE7ekte kuleden yakla\u015F\u0131k 400 m uzaktad\u0131r; oyunda caddenin ucuna kondu.",source:{title:"Wikipedia \u2014 Galata Mevlevi House",url:"https://en.wikipedia.org/wiki/Galata_Mevlevi_House"}},...md];var bl=[{db:-7,r:20.6,umbrella:!0,free:!1},{db:-2.5,r:19.6,umbrella:!1,free:!0},{db:2.5,r:19.6,umbrella:!1,free:!1},{db:7,r:20.6,umbrella:!0,free:!1},{db:-4.8,r:16.9,umbrella:!1,free:!1},{db:4.8,r:16.9,umbrella:!0,free:!0}],Ml=a=>{let t=vl.find(n=>n.id==="kahve"),e=ia(t.s+a.db);return[e[0]*a.r,e[1]*a.r]},Mm=bl.filter(a=>a.free).map(Ml);var Sl=`${MIRAS_KOK}galata-kulesi/insan/`,gd=a=>`
attribute vec4 aKem, aAgr; attribute float aPar; attribute vec4 aAnim; attribute vec3 aAnim2, aR0, aR1;   // aAnim2: kar\u0131\u015F\u0131lan \xF6nceki pozun sat\u0131r\u0131, faz\u0131 ve pay\u0131
uniform highp sampler2D uKem; varying vec3 vTon; varying float vPur;
vec3 iAc(float c) { return pow(vec3(floor(c / 65536.0), mod(floor(c / 256.0), 256.0), mod(c, 256.0)) / 255.0, vec3(2.2)); }
void iskelet(inout vec3 p, inout vec3 n) {
  vec4 A = vec4(0.0), B = vec4(0.0), C = vec4(0.0);
  for (int k = 0; k < 2; k++) {
    float pay = k == 0 ? 1.0 - aAnim2.z : aAnim2.z; if (pay < 0.004) continue; float sat = k == 0 ? aAnim.x : aAnim2.x, f = (k == 0 ? aAnim.z : aAnim2.y) * ${Lt}.0, f0 = floor(f); int r0 = int(sat + mod(f0, ${Lt}.0)), r1 = int(sat + mod(f0 + 1.0, ${Lt}.0)); float u = f - f0;
    for (int i = 0; i < ${a===0?4:2}; i++) { float w = aAgr[i] * pay; if (w < 0.004) continue; int x = int(aKem[i] + 0.5) * 3;
    ${a===2?"A += w * texelFetch(uKem, ivec2(x, r0), 0); B += w * texelFetch(uKem, ivec2(x + 1, r0), 0); C += w * texelFetch(uKem, ivec2(x + 2, r0), 0);":"A += w * mix(texelFetch(uKem, ivec2(x, r0), 0), texelFetch(uKem, ivec2(x, r1), 0), u); B += w * mix(texelFetch(uKem, ivec2(x + 1, r0), 0), texelFetch(uKem, ivec2(x + 1, r1), 0), u); C += w * mix(texelFetch(uKem, ivec2(x + 2, r0), 0), texelFetch(uKem, ivec2(x + 2, r1), 0), u);"} } }
  float s = ${a===0?"1.0":"max(aAgr.x + aAgr.y, 0.01)"}; vec4 q = vec4(p * ${(32767*al).toFixed(6)}, 1.0); p = vec3(dot(A, q), dot(B, q), dot(C, q)) / s; n = vec3(dot(A.xyz, n), dot(B.xyz, n), dot(C.xyz, n));
  if ((aPar > 6.5 && aPar < 7.5 && mod(aAnim.w, 2.0) < 0.5) || (aPar > 7.5 && aAnim.w < 1.5)) p = vec3(0.0, -5.0, 0.0);
}`,xd=`{ float k = aPar; vTon = k < 0.5 ? iAc(aR0.x) : k < 1.5 ? iAc(aR0.y) : k < 2.5 ? iAc(aR0.z) : k < 3.5 ? iAc(aR1.x) : k < 4.5 ? iAc(aR1.y) : k < 5.5 ? vec3(1.0) : k < 6.5 ? iAc(aR1.z) : k < 7.5 ? vec3(1.0) : mix(iAc(aR1.z), vec3(0.05), 0.45);
  vPur = k < 0.5 ? 0.62 : k < 1.5 ? 0.6 : k > 4.5 && k < 5.5 ? 0.12 : k > 6.5 && k < 7.5 ? 0.2 : k > 3.5 && k < 4.5 ? 0.55 : 0.92; }`;function yd(a,t,e){let n=s=>l=>{if(l.uniforms.uKem={value:t},l.vertexShader=l.vertexShader.replace("#include <common>",`#include <common>
${gd(a)}`),s){l.vertexShader=l.vertexShader.replace("#include <begin_vertex>","vec3 transformed = position, gN = vec3(0.0, 1.0, 0.0); iskelet(transformed, gN);");return}l.vertexShader=l.vertexShader.replace("#include <beginnormal_vertex>",`vec3 gP = position, objectNormal = normal; iskelet(gP, objectNormal);
${xd}`).replace("#include <begin_vertex>","vec3 transformed = gP;"),l.fragmentShader=l.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vTon; varying float vPur;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= vTon * 3.0;`).replace("#include <roughnessmap_fragment>","float roughnessFactor = vPur;")},i=new Oi(a===0?{map:e,side:Pe}:{vertexColors:!0,side:Pe});i.onBeforeCompile=n(!1),i.customProgramCacheKey=()=>`insan${a}`;let r=new Ui({depthPacking:Uo});return r.onBeforeCompile=n(!0),r.customProgramCacheKey=()=>`insang${a}`,{m:i,g:r}}function _d(a,t){let e=document.createElement("canvas");e.width=e.height=256;let n=e.getContext("2d",{willReadFrequently:!0});n.drawImage(a,0,0,256,256);let i=n.getImageData(0,0,256,256).data,r=new Float32Array(t.length/2*3);for(let s=0;s<t.length/2;s++){let l=(Math.min(255,Math.round((1-t[s*2+1]/65535)*255))*256+Math.min(255,Math.round(t[s*2]/65535*255)))*4;for(let o=0;o<3;o++)r[s*3+o]=Math.pow(i[l+o]/255,2.2)}return r}async function vd(a,t,e){let[n,i]=await Promise.all([fetch(`${Sl}k${a}.bin`).then(h=>{if(!h.ok)throw new Error("insan");return h.arrayBuffer()}),new Hi().loadAsync(`${Sl}k${a}.webp`)]),r=ol(n);i.colorSpace=Ct,i.anisotropy=4;let s=Qi*3,l=an.length*Lt,o=new Uint16Array(s*l*4);sl(r.kemik,(h,d)=>{o[h]=zo.toHalfFloat(d)},r.tel);let c=new ue(o,s,l,Ln,No);c.needsUpdate=!0;let u={};for(let h of an)on(h)&&(u[h]=rl(r.kemik,h));return{duzey:r.duzey.map((h,d)=>{let p=new It,g=h.pos.length/4,m=new Float32Array(g);for(let w=0;w<g;w++)m[w]=h.nor[w*4+3];p.setAttribute("position",new Un(new Nn(h.pos,4),3,0,!0)),p.setAttribute("normal",new Un(new Nn(h.nor,4),3,0,!0)),p.setAttribute("aPar",new X(m,1)),p.setAttribute("aKem",new X(h.kemik,4)),p.setAttribute("aAgr",new X(h.agirlik,4,!0)),p.setIndex(new X(h.index,1)),d===0?p.setAttribute("uv",new X(h.uv,2,!0)):p.setAttribute("color",new X(_d(i.image,h.uv),3));let y=new Qt(new Float32Array(t*4),4),x=new Qt(new Float32Array(t*3),3),_=new Qt(new Float32Array(t*3),3),b=new Qt(new Float32Array(t*3),3);for(let w of[y,x,_,b])w.setUsage(Fs);p.setAttribute("aAnim",y),p.setAttribute("aAnim2",x),p.setAttribute("aR0",_),p.setAttribute("aR1",b);let{m:M,g:S}=yd(d,c,i),E=new Te(p,M,t);return E.customDepthMaterial=S,E.instanceMatrix.setUsage(Fs),E.frustumCulled=!1,E.count=0,E.castShadow=e&&d<2,E.receiveShadow=e,E.userData.noCollide=!0,{mesh:E,anim:y,anim2:x,r0:_,r1:b}}),adim:u,kem:c,map:i}}var El=a=>{for(let t of a.duzey)t.mesh.geometry.dispose(),t.mesh.material.dispose(),t.mesh.customDepthMaterial?.dispose(),t.mesh.dispose();a.kem.dispose(),a.map.dispose()};var rr=class{constructor(t,e,n){this.kisiler=t;this.shadows=e;this.yer=n;this.grup=new Ae;this.gov=Dt.map(()=>null);this.bitti=!1;this.k=Vn();this.fr=new nn;this.pm=new D;this.s=new j(new v,1.3);this.m=new D;this.q=new et;this.v=new v;this.o=new v;this.c=new v;this.golge=new Te(new Bi(.34,14).rotateX(-Math.PI/2),new we({color:"#000",transparent:!0,opacity:.2,depthWrite:!1}),t.length),this.golge.frustumCulled=!1,this.golge.count=0,this.golge.userData.noCollide=!0,this.grup.add(this.golge),Dt.forEach((i,r)=>{let s=t.filter(l=>l.tip===r).length;s&&vd(r,s,e).then(l=>{if(this.bitti){El(l);return}this.gov[r]=l;for(let o of l.duzey)this.grup.add(o.mesh)}).catch(()=>{})})}birak(){this.bitti=!0,this.gov.forEach((t,e)=>{if(t){for(let n of t.duzey)n.mesh.removeFromParent();El(t)}this.gov[e]=null}),this.golge.geometry.dispose(),this.golge.material.dispose(),this.golge.dispose()}kare(t,e){let{shadows:n,k:i}=this,r=this.gov,s=this.c.setFromMatrixPosition(e.matrixWorld),l=n?11:7,o=n?38:24,c=0;this.fr.setFromProjectionMatrix(this.pm.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse));for(let u of r)if(u)for(let f of u.duzey)f.mesh.count=0;for(let u of this.kisiler){let f=r[u.tip];if(!f)continue;Wn(u,t,i);let{x:h,z:d}=i,{yaw:p}=i,g=h-s.x,m=d-s.z,y=Math.hypot(g,m),x=this.yer?this.yer(u,h,d,i.y):i.y;if(y<1.3&&Math.abs(s.y-x)<3&&(u.yol||u.rho)){let A=(1.3-y)*.9,R=Math.cos(p),P=-Math.sin(p),T=g*R+m*P>=0?1:-1;h+=R*A*T,d+=P*A*T}this.s.center.set(h,x+.9,d);let _=Math.hypot(y,s.y-x-1),b=this.fr.intersectsSphere(this.s);if(!b&&!(n&&_<16))continue;let M=b?_<l?0:_<o?1:2:1,S=f.duzey[M],E=S.mesh.count++,w=(A,R,P)=>{let T=f.adim[A];return((T?R/(T*u.olcek):P)%1+1)%1};this.q.setFromAxisAngle(lt.DEFAULT_UP,p),this.m.compose(this.v.set(h,x+.02,d),this.q,this.o.setScalar(u.olcek)),S.mesh.setMatrixAt(E,this.m),S.anim.setXYZW(E,an.indexOf(i.klip)*Lt,0,w(i.klip,i.yol,i.faz),(u.telefon?1:0)+(u.canta?2:0)),S.anim2.setXYZ(E,an.indexOf(i.klip2)*Lt,i.pay?w(i.klip2,i.yol2,i.faz2):0,i.pay),S.r0.setXYZ(E,u.renk[0],u.renk[1],u.renk[2]),S.r1.setXYZ(E,u.renk[3],u.renk[4],u.renk[5]),_<45&&this.golge.setMatrixAt(c++,this.m.makeScale(u.olcek,1,u.olcek).setPosition(h,x+.03,d))}this.golge.count=c,this.golge.instanceMatrix.needsUpdate=!0;for(let u of r)if(u){for(let f of u.duzey)if(f.mesh.count){f.mesh.instanceMatrix.needsUpdate=!0;for(let h of[f.anim,f.anim2,f.r0,f.r1])h.needsUpdate=!0}}}};var Al=Math.pow(2,-24),sr=Symbol("SKIP_GENERATION");function bd(a){return a.index?a.index.count:a.attributes.position.count}function Wt(a){return bd(a)/3}function Md(a,t=ArrayBuffer){return a>65535?new Uint32Array(new t(4*a)):new Uint16Array(new t(2*a))}function Tl(a,t){if(!a.index){let e=a.attributes.position.count,n=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,i=Md(e,n);a.setIndex(new X(i,1));for(let r=0;r<e;r++)i[r]=r}}function sa(a,t){let e=Wt(a),n=t||a.drawRange,i=n.start/3,r=(n.start+n.count)/3,s=Math.max(0,i),l=Math.min(e,r)-s;return[{offset:Math.floor(s),count:Math.floor(l)}]}function aa(a,t){if(!a.groups||!a.groups.length)return sa(a,t);let e=[],n=new Set,i=t||a.drawRange,r=i.start/3,s=(i.start+i.count)/3;for(let o of a.groups){let c=o.start/3,u=(o.start+o.count)/3;n.add(Math.max(r,c)),n.add(Math.min(s,u))}let l=Array.from(n.values()).sort((o,c)=>o-c);for(let o=0;o<l.length-1;o++){let c=l[o],u=l[o+1];e.push({offset:Math.floor(c),count:Math.floor(u-c)})}return e}function Rl(a,t){let e=Wt(a),n=aa(a,t).sort((s,l)=>s.offset-l.offset),i=n[n.length-1];i.count=Math.min(e-i.offset,i.count);let r=0;return n.forEach(({count:s})=>r+=s),e!==r}function ar(a,t,e,n,i){let r=1/0,s=1/0,l=1/0,o=-1/0,c=-1/0,u=-1/0,f=1/0,h=1/0,d=1/0,p=-1/0,g=-1/0,m=-1/0;for(let y=t*6,x=(t+e)*6;y<x;y+=6){let _=a[y+0],b=a[y+1],M=_-b,S=_+b;M<r&&(r=M),S>o&&(o=S),_<f&&(f=_),_>p&&(p=_);let E=a[y+2],w=a[y+3],A=E-w,R=E+w;A<s&&(s=A),R>c&&(c=R),E<h&&(h=E),E>g&&(g=E);let P=a[y+4],T=a[y+5],C=P-T,I=P+T;C<l&&(l=C),I>u&&(u=I),P<d&&(d=P),P>m&&(m=P)}n[0]=r,n[1]=s,n[2]=l,n[3]=o,n[4]=c,n[5]=u,i[0]=f,i[1]=h,i[2]=d,i[3]=p,i[4]=g,i[5]=m}function Cl(a,t=null,e=null,n=null){let i=a.attributes.position,r=a.index?a.index.array:null,s=Wt(a),l=i.normalized,o;t===null?(o=new Float32Array(s*6*4),e=0,n=s):(o=t,e=e||0,n=n||s);let c=i.array,u=i.offset||0,f=3;i.isInterleavedBufferAttribute&&(f=i.data.stride);let h=["getX","getY","getZ"];for(let d=e;d<e+n;d++){let p=d*3,g=d*6,m=p+0,y=p+1,x=p+2;r&&(m=r[m],y=r[y],x=r[x]),l||(m=m*f+u,y=y*f+u,x=x*f+u);for(let _=0;_<3;_++){let b,M,S;l?(b=i[h[_]](m),M=i[h[_]](y),S=i[h[_]](x)):(b=c[m+_],M=c[y+_],S=c[x+_]);let E=b;M<E&&(E=M),S<E&&(E=S);let w=b;M>w&&(w=M),S>w&&(w=S);let A=(w-E)/2,R=_*2;o[g+R+0]=E+A,o[g+R+1]=A+(Math.abs(E)+A)*Al}}return o}function Y(a,t,e){return e.min.x=t[a],e.min.y=t[a+1],e.min.z=t[a+2],e.max.x=t[a+3],e.max.y=t[a+4],e.max.z=t[a+5],e}function oa(a){let t=-1,e=-1/0;for(let n=0;n<3;n++){let i=a[n+3]-a[n];i>e&&(e=i,t=n)}return t}function la(a,t){t.set(a)}function ca(a,t,e){let n,i;for(let r=0;r<3;r++){let s=r+3;n=a[r],i=t[r],e[r]=n<i?n:i,n=a[s],i=t[s],e[s]=n>i?n:i}}function Xn(a,t,e){for(let n=0;n<3;n++){let i=t[a+2*n],r=t[a+2*n+1],s=i-r,l=i+r;s<e[n]&&(e[n]=s),l>e[n+3]&&(e[n+3]=l)}}function ln(a){let t=a[3]-a[0],e=a[4]-a[1],n=a[5]-a[2];return 2*(t*e+e*n+n*t)}var ee=32,Ed=(a,t)=>a.candidate-t.candidate,fe=new Array(ee).fill().map(()=>({count:0,bounds:new Float32Array(6),rightCacheBounds:new Float32Array(6),leftCacheBounds:new Float32Array(6),candidate:0})),or=new Float32Array(6);function kl(a,t,e,n,i,r){let s=-1,l=0;if(r===0)s=oa(t),s!==-1&&(l=(t[s]+t[s+3])/2);else if(r===1)s=oa(a),s!==-1&&(l=wd(e,n,i,s));else if(r===2){let o=ln(a),c=1.25*i,u=n*6,f=(n+i)*6;for(let h=0;h<3;h++){let d=t[h],m=(t[h+3]-d)/ee;if(i<ee/4){let y=[...fe];y.length=i;let x=0;for(let b=u;b<f;b+=6,x++){let M=y[x];M.candidate=e[b+2*h],M.count=0;let{bounds:S,leftCacheBounds:E,rightCacheBounds:w}=M;for(let A=0;A<3;A++)w[A]=1/0,w[A+3]=-1/0,E[A]=1/0,E[A+3]=-1/0,S[A]=1/0,S[A+3]=-1/0;Xn(b,e,S)}y.sort(Ed);let _=i;for(let b=0;b<_;b++){let M=y[b];for(;b+1<_&&y[b+1].candidate===M.candidate;)y.splice(b+1,1),_--}for(let b=u;b<f;b+=6){let M=e[b+2*h];for(let S=0;S<_;S++){let E=y[S];M>=E.candidate?Xn(b,e,E.rightCacheBounds):(Xn(b,e,E.leftCacheBounds),E.count++)}}for(let b=0;b<_;b++){let M=y[b],S=M.count,E=i-M.count,w=M.leftCacheBounds,A=M.rightCacheBounds,R=0;S!==0&&(R=ln(w)/o);let P=0;E!==0&&(P=ln(A)/o);let T=1+1.25*(R*S+P*E);T<c&&(s=h,c=T,l=M.candidate)}}else{for(let _=0;_<ee;_++){let b=fe[_];b.count=0,b.candidate=d+m+_*m;let M=b.bounds;for(let S=0;S<3;S++)M[S]=1/0,M[S+3]=-1/0}for(let _=u;_<f;_+=6){let S=~~((e[_+2*h]-d)/m);S>=ee&&(S=ee-1);let E=fe[S];E.count++,Xn(_,e,E.bounds)}let y=fe[ee-1];la(y.bounds,y.rightCacheBounds);for(let _=ee-2;_>=0;_--){let b=fe[_],M=fe[_+1];ca(b.bounds,M.rightCacheBounds,b.rightCacheBounds)}let x=0;for(let _=0;_<ee-1;_++){let b=fe[_],M=b.count,S=b.bounds,w=fe[_+1].rightCacheBounds;M!==0&&(x===0?la(S,or):ca(S,or,or)),x+=M;let A=0,R=0;x!==0&&(A=ln(or)/o);let P=i-x;P!==0&&(R=ln(w)/o);let T=1+1.25*(A*x+R*P);T<c&&(s=h,c=T,l=b.candidate)}}}}else console.warn(`MeshBVH: Invalid build strategy value ${r} used.`);return{axis:s,pos:l}}function wd(a,t,e,n){let i=0;for(let r=t,s=t+e;r<s;r++)i+=a[r*6+n*2];return i/e}var cn=class{constructor(){this.boundingData=new Float32Array(6)}};function Ll(a,t,e,n,i,r){let s=n,l=n+i-1,o=r.pos,c=r.axis*2;for(;;){for(;s<=l&&e[s*6+c]<o;)s++;for(;s<=l&&e[l*6+c]>=o;)l--;if(s<l){for(let u=0;u<3;u++){let f=t[s*3+u];t[s*3+u]=t[l*3+u],t[l*3+u]=f}for(let u=0;u<6;u++){let f=e[s*6+u];e[s*6+u]=e[l*6+u],e[l*6+u]=f}s++,l--}else return s}}function Dl(a,t,e,n,i,r){let s=n,l=n+i-1,o=r.pos,c=r.axis*2;for(;;){for(;s<=l&&e[s*6+c]<o;)s++;for(;s<=l&&e[l*6+c]>=o;)l--;if(s<l){let u=a[s];a[s]=a[l],a[l]=u;for(let f=0;f<6;f++){let h=e[s*6+f];e[s*6+f]=e[l*6+f],e[l*6+f]=h}s++,l--}else return s}}function $(a,t){return t[a+15]===65535}function Q(a,t){return t[a+6]}function nt(a,t){return t[a+14]}function st(a){return a+8}function at(a,t){return t[a+6]}function lr(a,t){return t[a+7]}var Nl,Yn,cr,Ul,Ad=Math.pow(2,32);function ur(a){return"count"in a?1:1+ur(a.left)+ur(a.right)}function Fl(a,t,e){return Nl=new Float32Array(e),Yn=new Uint32Array(e),cr=new Uint16Array(e),Ul=new Uint8Array(e),ua(a,t)}function ua(a,t){let e=a/4,n=a/2,i="count"in t,r=t.boundingData;for(let s=0;s<6;s++)Nl[e+s]=r[s];if(i)if(t.buffer){let s=t.buffer;Ul.set(new Uint8Array(s),a);for(let l=a,o=a+s.byteLength;l<o;l+=32){let c=l/2;$(c,cr)||(Yn[l/4+6]+=e)}return a+s.byteLength}else{let s=t.offset,l=t.count;return Yn[e+6]=s,cr[n+14]=l,cr[n+15]=65535,a+32}else{let s=t.left,l=t.right,o=t.splitAxis,c;if(c=ua(a+32,s),c/4>Ad)throw new Error("MeshBVH: Cannot store child pointer greater than 32 bits.");return Yn[e+6]=c/4,c=ua(c,l),Yn[e+7]=o,c}}function Td(a,t){let e=(a.index?a.index.count:a.attributes.position.count)/3,n=e>2**16,i=n?4:2,r=t?new SharedArrayBuffer(e*i):new ArrayBuffer(e*i),s=n?new Uint32Array(r):new Uint16Array(r);for(let l=0,o=s.length;l<o;l++)s[l]=l;return s}function Rd(a,t,e,n,i){let{maxDepth:r,verbose:s,maxLeafTris:l,strategy:o,onProgress:c,indirect:u}=i,f=a._indirectBuffer,h=a.geometry,d=h.index?h.index.array:null,p=u?Dl:Ll,g=Wt(h),m=new Float32Array(6),y=!1,x=new cn;return ar(t,e,n,x.boundingData,m),b(x,e,n,m),x;function _(M){c&&c(M/g)}function b(M,S,E,w=null,A=0){if(!y&&A>=r&&(y=!0,s&&(console.warn(`MeshBVH: Max depth of ${r} reached when generating BVH. Consider increasing maxDepth.`),console.warn(h))),E<=l||A>=r)return _(S+E),M.offset=S,M.count=E,M;let R=kl(M.boundingData,w,t,S,E,o);if(R.axis===-1)return _(S+E),M.offset=S,M.count=E,M;let P=p(f,d,t,S,E,R);if(P===S||P===S+E)_(S+E),M.offset=S,M.count=E;else{M.splitAxis=R.axis;let T=new cn,C=S,I=P-S;M.left=T,ar(t,C,I,T.boundingData,m),b(T,C,I,m,A+1);let L=new cn,U=P,Z=E-I;M.right=L,ar(t,U,Z,L.boundingData,m),b(L,U,Z,m,A+1)}return M}}function Bl(a,t){let e=a.geometry;t.indirect&&(a._indirectBuffer=Td(e,t.useSharedArrayBuffer),Rl(e,t.range)&&!t.verbose&&console.warn('MeshBVH: Provided geometry contains groups or a range that do not fully span the vertex contents while using the "indirect" option. BVH may incorrectly report intersections on unrendered portions of the geometry.')),a._indirectBuffer||Tl(e,t);let n=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,i=Cl(e),r=t.indirect?sa(e,t.range):aa(e,t.range);a._roots=r.map(s=>{let l=Rd(a,i,s.offset,s.count,t),o=ur(l),c=new n(32*o);return Fl(0,l,c),c})}var bt=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(t,e){let n=1/0,i=-1/0;for(let r=0,s=t.length;r<s;r++){let o=t[r][e];n=o<n?o:n,i=o>i?o:i}this.min=n,this.max=i}setFromPoints(t,e){let n=1/0,i=-1/0;for(let r=0,s=e.length;r<s;r++){let l=e[r],o=t.dot(l);n=o<n?o:n,i=o>i?o:i}this.min=n,this.max=i}isSeparated(t){return this.min>t.max||t.min>this.max}};bt.prototype.setFromBox=function(){let a=new v;return function(e,n){let i=n.min,r=n.max,s=1/0,l=-1/0;for(let o=0;o<=1;o++)for(let c=0;c<=1;c++)for(let u=0;u<=1;u++){a.x=i.x*o+r.x*(1-o),a.y=i.y*c+r.y*(1-c),a.z=i.z*u+r.z*(1-u);let f=e.dot(a);s=Math.min(f,s),l=Math.max(f,l)}this.min=s,this.max=l}}();var mg=function(){let a=new bt;return function(e,n){let i=e.points,r=e.satAxes,s=e.satBounds,l=n.points,o=n.satAxes,c=n.satBounds;for(let u=0;u<3;u++){let f=s[u],h=r[u];if(a.setFromPoints(h,l),f.isSeparated(a))return!1}for(let u=0;u<3;u++){let f=c[u],h=o[u];if(a.setFromPoints(h,i),f.isSeparated(a))return!1}}}();var Cd=function(){let a=new v,t=new v,e=new v;return function(i,r,s){let l=i.start,o=a,c=r.start,u=t;e.subVectors(l,c),a.subVectors(i.end,i.start),t.subVectors(r.end,r.start);let f=e.dot(u),h=u.dot(o),d=u.dot(u),p=e.dot(o),m=o.dot(o)*d-h*h,y,x;m!==0?y=(f*h-p*d)/m:y=0,x=(f+y*h)/d,s.x=y,s.y=x}}(),Kn=function(){let a=new W,t=new v,e=new v;return function(i,r,s,l){Cd(i,r,a);let o=a.x,c=a.y;if(o>=0&&o<=1&&c>=0&&c<=1){i.at(o,s),r.at(c,l);return}else if(o>=0&&o<=1){c<0?r.at(0,l):r.at(1,l),i.closestPointToPoint(l,!0,s);return}else if(c>=0&&c<=1){o<0?i.at(0,s):i.at(1,s),r.closestPointToPoint(s,!0,l);return}else{let u;o<0?u=i.start:u=i.end;let f;c<0?f=r.start:f=r.end;let h=t,d=e;if(i.closestPointToPoint(f,!0,t),r.closestPointToPoint(u,!0,e),h.distanceToSquared(f)<=d.distanceToSquared(u)){s.copy(h),l.copy(f);return}else{s.copy(u),l.copy(d);return}}}}(),Ol=function(){let a=new v,t=new v,e=new Pt,n=new vt;return function(r,s){let{radius:l,center:o}=r,{a:c,b:u,c:f}=s;if(n.start=c,n.end=u,n.closestPointToPoint(o,!0,a).distanceTo(o)<=l||(n.start=c,n.end=f,n.closestPointToPoint(o,!0,a).distanceTo(o)<=l)||(n.start=u,n.end=f,n.closestPointToPoint(o,!0,a).distanceTo(o)<=l))return!0;let g=s.getPlane(e);if(Math.abs(g.distanceToPoint(o))<=l){let y=g.projectPoint(o,t);if(s.containsPoint(y))return!0}return!1}}();var Pd=1e-15;function ha(a){return Math.abs(a)<Pd}var ct=class extends _t{constructor(...t){super(...t),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new v),this.satBounds=new Array(4).fill().map(()=>new bt),this.points=[this.a,this.b,this.c],this.sphere=new j,this.plane=new Pt,this.needsUpdate=!0}intersectsSphere(t){return Ol(t,this)}update(){let t=this.a,e=this.b,n=this.c,i=this.points,r=this.satAxes,s=this.satBounds,l=r[0],o=s[0];this.getNormal(l),o.setFromPoints(l,i);let c=r[1],u=s[1];c.subVectors(t,e),u.setFromPoints(c,i);let f=r[2],h=s[2];f.subVectors(e,n),h.setFromPoints(f,i);let d=r[3],p=s[3];d.subVectors(n,t),p.setFromPoints(d,i),this.sphere.setFromPoints(this.points),this.plane.setFromNormalAndCoplanarPoint(l,t),this.needsUpdate=!1}};ct.prototype.closestPointToSegment=function(){let a=new v,t=new v,e=new vt;return function(i,r=null,s=null){let{start:l,end:o}=i,c=this.points,u,f=1/0;for(let h=0;h<3;h++){let d=(h+1)%3;e.start.copy(c[h]),e.end.copy(c[d]),Kn(e,i,a,t),u=a.distanceToSquared(t),u<f&&(f=u,r&&r.copy(a),s&&s.copy(t))}return this.closestPointToPoint(l,a),u=l.distanceToSquared(a),u<f&&(f=u,r&&r.copy(a),s&&s.copy(l)),this.closestPointToPoint(o,a),u=o.distanceToSquared(a),u<f&&(f=u,r&&r.copy(a),s&&s.copy(o)),Math.sqrt(f)}}();ct.prototype.intersectsTriangle=function(){let a=new ct,t=new Array(3),e=new Array(3),n=new bt,i=new bt,r=new v,s=new v,l=new v,o=new v,c=new v,u=new vt,f=new vt,h=new vt,d=new v;function p(g,m,y){let x=g.points,_=0,b=-1;for(let M=0;M<3;M++){let{start:S,end:E}=u;S.copy(x[M]),E.copy(x[(M+1)%3]),u.delta(s);let w=ha(m.distanceToPoint(S));if(ha(m.normal.dot(s))&&w){y.copy(u),_=2;break}let A=m.intersectLine(u,d);if(!A&&w&&d.copy(S),(A||w)&&!ha(d.distanceTo(E))){if(_<=1)(_===1?y.start:y.end).copy(d),w&&(b=_);else if(_>=2){(b===1?y.start:y.end).copy(d),_=2;break}if(_++,_===2&&b===-1)break}}return _}return function(m,y=null,x=!1){this.needsUpdate&&this.update(),m.isExtendedTriangle?m.needsUpdate&&m.update():(a.copy(m),a.update(),m=a);let _=this.plane,b=m.plane;if(Math.abs(_.normal.dot(b.normal))>1-1e-10){let M=this.satBounds,S=this.satAxes;e[0]=m.a,e[1]=m.b,e[2]=m.c;for(let A=0;A<4;A++){let R=M[A],P=S[A];if(n.setFromPoints(P,e),R.isSeparated(n))return!1}let E=m.satBounds,w=m.satAxes;t[0]=this.a,t[1]=this.b,t[2]=this.c;for(let A=0;A<4;A++){let R=E[A],P=w[A];if(n.setFromPoints(P,t),R.isSeparated(n))return!1}for(let A=0;A<4;A++){let R=S[A];for(let P=0;P<4;P++){let T=w[P];if(r.crossVectors(R,T),n.setFromPoints(r,t),i.setFromPoints(r,e),n.isSeparated(i))return!1}}return y&&(x||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),y.start.set(0,0,0),y.end.set(0,0,0)),!0}else{let M=p(this,b,f);if(M===1&&m.containsPoint(f.end))return y&&(y.start.copy(f.end),y.end.copy(f.end)),!0;if(M!==2)return!1;let S=p(m,_,h);if(S===1&&this.containsPoint(h.end))return y&&(y.start.copy(h.end),y.end.copy(h.end)),!0;if(S!==2)return!1;if(f.delta(l),h.delta(o),l.dot(o)<0){let C=h.start;h.start=h.end,h.end=C}let E=f.start.dot(l),w=f.end.dot(l),A=h.start.dot(l),R=h.end.dot(l),P=w<A,T=E<R;return E!==R&&A!==w&&P===T?!1:(y&&(c.subVectors(f.start,h.start),c.dot(l)>0?y.start.copy(f.start):y.start.copy(h.start),c.subVectors(f.end,h.end),c.dot(l)<0?y.end.copy(f.end):y.end.copy(h.end)),!0)}}}();ct.prototype.distanceToPoint=function(){let a=new v;return function(e){return this.closestPointToPoint(e,a),e.distanceTo(a)}}();ct.prototype.distanceToTriangle=function(){let a=new v,t=new v,e=["a","b","c"],n=new vt,i=new vt;return function(s,l=null,o=null){let c=l||o?n:null;if(this.intersectsTriangle(s,c))return(l||o)&&(l&&c.getCenter(l),o&&c.getCenter(o)),0;let u=1/0;for(let f=0;f<3;f++){let h,d=e[f],p=s[d];this.closestPointToPoint(p,a),h=p.distanceToSquared(a),h<u&&(u=h,l&&l.copy(a),o&&o.copy(p));let g=this[d];s.closestPointToPoint(g,a),h=g.distanceToSquared(a),h<u&&(u=h,l&&l.copy(g),o&&o.copy(a))}for(let f=0;f<3;f++){let h=e[f],d=e[(f+1)%3];n.set(this[h],this[d]);for(let p=0;p<3;p++){let g=e[p],m=e[(p+1)%3];i.set(s[g],s[m]),Kn(n,i,a,t);let y=a.distanceToSquared(t);y<u&&(u=y,l&&l.copy(a),o&&o.copy(t))}}return Math.sqrt(u)}}();var J=class{constructor(t,e,n){this.isOrientedBox=!0,this.min=new v,this.max=new v,this.matrix=new D,this.invMatrix=new D,this.points=new Array(8).fill().map(()=>new v),this.satAxes=new Array(3).fill().map(()=>new v),this.satBounds=new Array(3).fill().map(()=>new bt),this.alignedSatBounds=new Array(3).fill().map(()=>new bt),this.needsUpdate=!1,t&&this.min.copy(t),e&&this.max.copy(e),n&&this.matrix.copy(n)}set(t,e,n){this.min.copy(t),this.max.copy(e),this.matrix.copy(n),this.needsUpdate=!0}copy(t){this.min.copy(t.min),this.max.copy(t.max),this.matrix.copy(t.matrix),this.needsUpdate=!0}};J.prototype.update=function(){return function(){let t=this.matrix,e=this.min,n=this.max,i=this.points;for(let c=0;c<=1;c++)for(let u=0;u<=1;u++)for(let f=0;f<=1;f++){let h=1*c|2*u|4*f,d=i[h];d.x=c?n.x:e.x,d.y=u?n.y:e.y,d.z=f?n.z:e.z,d.applyMatrix4(t)}let r=this.satBounds,s=this.satAxes,l=i[0];for(let c=0;c<3;c++){let u=s[c],f=r[c],h=1<<c,d=i[h];u.subVectors(l,d),f.setFromPoints(u,i)}let o=this.alignedSatBounds;o[0].setFromPointsField(i,"x"),o[1].setFromPointsField(i,"y"),o[2].setFromPointsField(i,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}}();J.prototype.intersectsBox=function(){let a=new bt;return function(e){this.needsUpdate&&this.update();let n=e.min,i=e.max,r=this.satBounds,s=this.satAxes,l=this.alignedSatBounds;if(a.min=n.x,a.max=i.x,l[0].isSeparated(a)||(a.min=n.y,a.max=i.y,l[1].isSeparated(a))||(a.min=n.z,a.max=i.z,l[2].isSeparated(a)))return!1;for(let o=0;o<3;o++){let c=s[o],u=r[o];if(a.setFromBox(c,e),u.isSeparated(a))return!1}return!0}}();J.prototype.intersectsTriangle=function(){let a=new ct,t=new Array(3),e=new bt,n=new bt,i=new v;return function(s){this.needsUpdate&&this.update(),s.isExtendedTriangle?s.needsUpdate&&s.update():(a.copy(s),a.update(),s=a);let l=this.satBounds,o=this.satAxes;t[0]=s.a,t[1]=s.b,t[2]=s.c;for(let h=0;h<3;h++){let d=l[h],p=o[h];if(e.setFromPoints(p,t),d.isSeparated(e))return!1}let c=s.satBounds,u=s.satAxes,f=this.points;for(let h=0;h<3;h++){let d=c[h],p=u[h];if(e.setFromPoints(p,f),d.isSeparated(e))return!1}for(let h=0;h<3;h++){let d=o[h];for(let p=0;p<4;p++){let g=u[p];if(i.crossVectors(d,g),e.setFromPoints(i,t),n.setFromPoints(i,f),e.isSeparated(n))return!1}}return!0}}();J.prototype.closestPointToPoint=function(){return function(t,e){return this.needsUpdate&&this.update(),e.copy(t).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),e}}();J.prototype.distanceToPoint=function(){let a=new v;return function(e){return this.closestPointToPoint(e,a),e.distanceTo(a)}}();J.prototype.distanceToBox=function(){let a=["x","y","z"],t=new Array(12).fill().map(()=>new vt),e=new Array(12).fill().map(()=>new vt),n=new v,i=new v;return function(s,l=0,o=null,c=null){if(this.needsUpdate&&this.update(),this.intersectsBox(s))return(o||c)&&(s.getCenter(i),this.closestPointToPoint(i,n),s.closestPointToPoint(n,i),o&&o.copy(n),c&&c.copy(i)),0;let u=l*l,f=s.min,h=s.max,d=this.points,p=1/0;for(let m=0;m<8;m++){let y=d[m];i.copy(y).clamp(f,h);let x=y.distanceToSquared(i);if(x<p&&(p=x,o&&o.copy(y),c&&c.copy(i),x<u))return Math.sqrt(x)}let g=0;for(let m=0;m<3;m++)for(let y=0;y<=1;y++)for(let x=0;x<=1;x++){let _=(m+1)%3,b=(m+2)%3,M=y<<_|x<<b,S=1<<m|y<<_|x<<b,E=d[M],w=d[S];t[g].set(E,w);let R=a[m],P=a[_],T=a[b],C=e[g],I=C.start,L=C.end;I[R]=f[R],I[P]=y?f[P]:h[P],I[T]=x?f[T]:h[P],L[R]=h[R],L[P]=y?f[P]:h[P],L[T]=x?f[T]:h[P],g++}for(let m=0;m<=1;m++)for(let y=0;y<=1;y++)for(let x=0;x<=1;x++){i.x=m?h.x:f.x,i.y=y?h.y:f.y,i.z=x?h.z:f.z,this.closestPointToPoint(i,n);let _=i.distanceToSquared(n);if(_<p&&(p=_,o&&o.copy(n),c&&c.copy(i),_<u))return Math.sqrt(_)}for(let m=0;m<12;m++){let y=t[m];for(let x=0;x<12;x++){let _=e[x];Kn(y,_,n,i);let b=n.distanceToSquared(i);if(b<p&&(p=b,o&&o.copy(n),c&&c.copy(i),b<u))return Math.sqrt(b)}}return Math.sqrt(p)}}();var de=class{constructor(t){this._getNewPrimitive=t,this._primitives=[]}getPrimitive(){let t=this._primitives;return t.length===0?this._getNewPrimitive():t.pop()}releasePrimitive(t){this._primitives.push(t)}};var fa=class extends de{constructor(){super(()=>new ct)}},xt=new fa;var da=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let t=[],e=null;this.setBuffer=n=>{e&&t.push(e),e=n,this.float32Array=new Float32Array(n),this.uint16Array=new Uint16Array(n),this.uint32Array=new Uint32Array(n)},this.clearBuffer=()=>{e=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,t.length!==0&&this.setBuffer(t.pop())}}},O=new da;var pe,hn,un=[],fr=new de(()=>new H);function zl(a,t,e,n,i,r){pe=fr.getPrimitive(),hn=fr.getPrimitive(),un.push(pe,hn),O.setBuffer(a._roots[t]);let s=pa(0,a.geometry,e,n,i,r);O.clearBuffer(),fr.releasePrimitive(pe),fr.releasePrimitive(hn),un.pop(),un.pop();let l=un.length;return l>0&&(hn=un[l-1],pe=un[l-2]),s}function pa(a,t,e,n,i=null,r=0,s=0){let{float32Array:l,uint16Array:o,uint32Array:c}=O,u=a*2;if($(u,o)){let h=Q(a,c),d=nt(u,o);return Y(a,l,pe),n(h,d,!1,s,r+a,pe)}else{let R=function(T){let{uint16Array:C,uint32Array:I}=O,L=T*2;for(;!$(L,C);)T=st(T),L=T*2;return Q(T,I)},P=function(T){let{uint16Array:C,uint32Array:I}=O,L=T*2;for(;!$(L,C);)T=at(T,I),L=T*2;return Q(T,I)+nt(L,C)},h=st(a),d=at(a,c),p=h,g=d,m,y,x,_;if(i&&(x=pe,_=hn,Y(p,l,x),Y(g,l,_),m=i(x),y=i(_),y<m)){p=d,g=h;let T=m;m=y,y=T,x=_}x||(x=pe,Y(p,l,x));let b=$(p*2,o),M=e(x,b,m,s+1,r+p),S;if(M===2){let T=R(p),I=P(p)-T;S=n(T,I,!0,s+1,r+p,x)}else S=M&&pa(p,t,e,n,i,r,s+1);if(S)return!0;_=hn,Y(g,l,_);let E=$(g*2,o),w=e(_,E,y,s+1,r+g),A;if(w===2){let T=R(g),I=P(g)-T;A=n(T,I,!0,s+1,r+g,_)}else A=w&&pa(g,t,e,n,i,r,s+1);return!!A}}var Zn=new v,ga=new v;function Hl(a,t,e={},n=0,i=1/0){let r=n*n,s=i*i,l=1/0,o=null;if(a.shapecast({boundsTraverseOrder:u=>(Zn.copy(t).clamp(u.min,u.max),Zn.distanceToSquared(t)),intersectsBounds:(u,f,h)=>h<l&&h<s,intersectsTriangle:(u,f)=>{u.closestPointToPoint(t,Zn);let h=t.distanceToSquared(Zn);return h<l&&(ga.copy(Zn),l=h,o=f),h<r}}),l===1/0)return null;let c=Math.sqrt(l);return e.point?e.point.copy(ga):e.point=ga.clone(),e.distance=c,e.faceIndex=o,e}var fn=new v,dn=new v,pn=new v,dr=new W,pr=new W,mr=new W,Vl=new v,Gl=new v,Wl=new v,gr=new v;function kd(a,t,e,n,i,r,s,l){let o;if(r===Bn?o=a.intersectTriangle(n,e,t,!0,i):o=a.intersectTriangle(t,e,n,r!==Pe,i),o===null)return null;let c=a.origin.distanceTo(i);return c<s||c>l?null:{distance:c,point:i.clone()}}function Ld(a,t,e,n,i,r,s,l,o,c,u){fn.fromBufferAttribute(t,r),dn.fromBufferAttribute(t,s),pn.fromBufferAttribute(t,l);let f=kd(a,fn,dn,pn,gr,o,c,u);if(f){n&&(dr.fromBufferAttribute(n,r),pr.fromBufferAttribute(n,s),mr.fromBufferAttribute(n,l),f.uv=_t.getInterpolation(gr,fn,dn,pn,dr,pr,mr,new W)),i&&(dr.fromBufferAttribute(i,r),pr.fromBufferAttribute(i,s),mr.fromBufferAttribute(i,l),f.uv1=_t.getInterpolation(gr,fn,dn,pn,dr,pr,mr,new W)),e&&(Vl.fromBufferAttribute(e,r),Gl.fromBufferAttribute(e,s),Wl.fromBufferAttribute(e,l),f.normal=_t.getInterpolation(gr,fn,dn,pn,Vl,Gl,Wl,new v),f.normal.dot(a.direction)>0&&f.normal.multiplyScalar(-1));let h={a:r,b:s,c:l,normal:new v,materialIndex:0};_t.getNormal(fn,dn,pn,h.normal),f.face=h,f.faceIndex=r}return f}function mn(a,t,e,n,i,r,s){let l=n*3,o=l+0,c=l+1,u=l+2,f=a.index;a.index&&(o=f.getX(o),c=f.getX(c),u=f.getX(u));let{position:h,normal:d,uv:p,uv1:g}=a.attributes,m=Ld(e,h,d,p,g,o,c,u,t,r,s);return m?(m.faceIndex=n,i&&i.push(m),m):null}function q(a,t,e,n){let i=a.a,r=a.b,s=a.c,l=t,o=t+1,c=t+2;e&&(l=e.getX(l),o=e.getX(o),c=e.getX(c)),i.x=n.getX(l),i.y=n.getY(l),i.z=n.getZ(l),r.x=n.getX(o),r.y=n.getY(o),r.z=n.getZ(o),s.x=n.getX(c),s.y=n.getY(c),s.z=n.getZ(c)}function Xl(a,t,e,n,i,r,s,l){let{geometry:o,_indirectBuffer:c}=a;for(let u=n,f=n+i;u<f;u++)mn(o,t,e,u,r,s,l)}function Yl(a,t,e,n,i,r,s){let{geometry:l,_indirectBuffer:o}=a,c=1/0,u=null;for(let f=n,h=n+i;f<h;f++){let d;d=mn(l,t,e,f,null,r,s),d&&d.distance<c&&(u=d,c=d.distance)}return u}function ql(a,t,e,n,i,r,s){let{geometry:l}=e,{index:o}=l,c=l.attributes.position;for(let u=a,f=t+a;u<f;u++){let h;if(h=u,q(s,h*3,o,c),s.needsUpdate=!0,n(s,h,i,r))return!0}return!1}function Kl(a,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=a.geometry,n=e.index?e.index.array:null,i=e.attributes.position,r,s,l,o,c=0,u=a._roots;for(let h=0,d=u.length;h<d;h++)r=u[h],s=new Uint32Array(r),l=new Uint16Array(r),o=new Float32Array(r),f(0,c),c+=r.byteLength;function f(h,d,p=!1){let g=h*2;if(l[g+15]===65535){let y=s[h+6],x=l[g+14],_=1/0,b=1/0,M=1/0,S=-1/0,E=-1/0,w=-1/0;for(let A=3*y,R=3*(y+x);A<R;A++){let P=n[A],T=i.getX(P),C=i.getY(P),I=i.getZ(P);T<_&&(_=T),T>S&&(S=T),C<b&&(b=C),C>E&&(E=C),I<M&&(M=I),I>w&&(w=I)}return o[h+0]!==_||o[h+1]!==b||o[h+2]!==M||o[h+3]!==S||o[h+4]!==E||o[h+5]!==w?(o[h+0]=_,o[h+1]=b,o[h+2]=M,o[h+3]=S,o[h+4]=E,o[h+5]=w,!0):!1}else{let y=h+8,x=s[h+6],_=y+d,b=x+d,M=p,S=!1,E=!1;t?M||(S=t.has(_),E=t.has(b),M=!S&&!E):(S=!0,E=!0);let w=M||S,A=M||E,R=!1;w&&(R=f(y,d,M));let P=!1;A&&(P=f(x,d,M));let T=R||P;if(T)for(let C=0;C<3;C++){let I=y+C,L=x+C,U=o[I],Z=o[I+3],ot=o[L],it=o[L+3];o[h+C]=U<ot?U:ot,o[h+C+3]=Z>it?Z:it}return T}}}function Nt(a,t,e,n,i){let r,s,l,o,c,u,f=1/e.direction.x,h=1/e.direction.y,d=1/e.direction.z,p=e.origin.x,g=e.origin.y,m=e.origin.z,y=t[a],x=t[a+3],_=t[a+1],b=t[a+3+1],M=t[a+2],S=t[a+3+2];return f>=0?(r=(y-p)*f,s=(x-p)*f):(r=(x-p)*f,s=(y-p)*f),h>=0?(l=(_-g)*h,o=(b-g)*h):(l=(b-g)*h,o=(_-g)*h),r>o||l>s||((l>r||isNaN(r))&&(r=l),(o<s||isNaN(s))&&(s=o),d>=0?(c=(M-m)*d,u=(S-m)*d):(c=(S-m)*d,u=(M-m)*d),r>u||c>s)?!1:((c>r||r!==r)&&(r=c),(u<s||s!==s)&&(s=u),r<=i&&s>=n)}function Zl(a,t,e,n,i,r,s,l){let{geometry:o,_indirectBuffer:c}=a;for(let u=n,f=n+i;u<f;u++){let h=c?c[u]:u;mn(o,t,e,h,r,s,l)}}function $l(a,t,e,n,i,r,s){let{geometry:l,_indirectBuffer:o}=a,c=1/0,u=null;for(let f=n,h=n+i;f<h;f++){let d;d=mn(l,t,e,o?o[f]:f,null,r,s),d&&d.distance<c&&(u=d,c=d.distance)}return u}function Jl(a,t,e,n,i,r,s){let{geometry:l}=e,{index:o}=l,c=l.attributes.position;for(let u=a,f=t+a;u<f;u++){let h;if(h=e.resolveTriangleIndex(u),q(s,h*3,o,c),s.needsUpdate=!0,n(s,h,i,r))return!0}return!1}function jl(a,t,e,n,i,r,s){O.setBuffer(a._roots[t]),xa(0,a,e,n,i,r,s),O.clearBuffer()}function xa(a,t,e,n,i,r,s){let{float32Array:l,uint16Array:o,uint32Array:c}=O,u=a*2;if($(u,o)){let h=Q(a,c),d=nt(u,o);Xl(t,e,n,h,d,i,r,s)}else{let h=st(a);Nt(h,l,n,r,s)&&xa(h,t,e,n,i,r,s);let d=at(a,c);Nt(d,l,n,r,s)&&xa(d,t,e,n,i,r,s)}}var Dd=["x","y","z"];function Ql(a,t,e,n,i,r){O.setBuffer(a._roots[t]);let s=ya(0,a,e,n,i,r);return O.clearBuffer(),s}function ya(a,t,e,n,i,r){let{float32Array:s,uint16Array:l,uint32Array:o}=O,c=a*2;if($(c,l)){let f=Q(a,o),h=nt(c,l);return Yl(t,e,n,f,h,i,r)}else{let f=lr(a,o),h=Dd[f],p=n.direction[h]>=0,g,m;p?(g=st(a),m=at(a,o)):(g=at(a,o),m=st(a));let x=Nt(g,s,n,i,r)?ya(g,t,e,n,i,r):null;if(x){let M=x.point[h];if(p?M<=s[m+f]:M>=s[m+f+3])return x}let b=Nt(m,s,n,i,r)?ya(m,t,e,n,i,r):null;return x&&b?x.distance<=b.distance?x:b:x||b||null}}var xr=new H,gn=new ct,xn=new ct,$n=new D,tc=new J,yr=new J;function ec(a,t,e,n){O.setBuffer(a._roots[t]);let i=_a(0,a,e,n);return O.clearBuffer(),i}function _a(a,t,e,n,i=null){let{float32Array:r,uint16Array:s,uint32Array:l}=O,o=a*2;if(i===null&&(e.boundingBox||e.computeBoundingBox(),tc.set(e.boundingBox.min,e.boundingBox.max,n),i=tc),$(o,s)){let u=t.geometry,f=u.index,h=u.attributes.position,d=e.index,p=e.attributes.position,g=Q(a,l),m=nt(o,s);if($n.copy(n).invert(),e.boundsTree)return Y(a,r,yr),yr.matrix.copy($n),yr.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:x=>yr.intersectsBox(x),intersectsTriangle:x=>{x.a.applyMatrix4(n),x.b.applyMatrix4(n),x.c.applyMatrix4(n),x.needsUpdate=!0;for(let _=g*3,b=(m+g)*3;_<b;_+=3)if(q(xn,_,f,h),xn.needsUpdate=!0,x.intersectsTriangle(xn))return!0;return!1}});for(let y=g*3,x=(m+g)*3;y<x;y+=3){q(gn,y,f,h),gn.a.applyMatrix4($n),gn.b.applyMatrix4($n),gn.c.applyMatrix4($n),gn.needsUpdate=!0;for(let _=0,b=d.count;_<b;_+=3)if(q(xn,_,d,p),xn.needsUpdate=!0,gn.intersectsTriangle(xn))return!0}}else{let u=a+8,f=l[a+6];return Y(u,r,xr),!!(i.intersectsBox(xr)&&_a(u,t,e,n,i)||(Y(f,r,xr),i.intersectsBox(xr)&&_a(f,t,e,n,i)))}}var _r=new D,va=new J,Jn=new J,Nd=new v,Ud=new v,Fd=new v,Bd=new v;function nc(a,t,e,n={},i={},r=0,s=1/0){t.boundingBox||t.computeBoundingBox(),va.set(t.boundingBox.min,t.boundingBox.max,e),va.needsUpdate=!0;let l=a.geometry,o=l.attributes.position,c=l.index,u=t.attributes.position,f=t.index,h=xt.getPrimitive(),d=xt.getPrimitive(),p=Nd,g=Ud,m=null,y=null;i&&(m=Fd,y=Bd);let x=1/0,_=null,b=null;return _r.copy(e).invert(),Jn.matrix.copy(_r),a.shapecast({boundsTraverseOrder:M=>va.distanceToBox(M),intersectsBounds:(M,S,E)=>E<x&&E<s?(S&&(Jn.min.copy(M.min),Jn.max.copy(M.max),Jn.needsUpdate=!0),!0):!1,intersectsRange:(M,S)=>{if(t.boundsTree)return t.boundsTree.shapecast({boundsTraverseOrder:w=>Jn.distanceToBox(w),intersectsBounds:(w,A,R)=>R<x&&R<s,intersectsRange:(w,A)=>{for(let R=w,P=w+A;R<P;R++){q(d,3*R,f,u),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let T=M,C=M+S;T<C;T++){q(h,3*T,c,o),h.needsUpdate=!0;let I=h.distanceToTriangle(d,p,m);if(I<x&&(g.copy(p),y&&y.copy(m),x=I,_=T,b=R),I<r)return!0}}}});{let E=Wt(t);for(let w=0,A=E;w<A;w++){q(d,3*w,f,u),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let R=M,P=M+S;R<P;R++){q(h,3*R,c,o),h.needsUpdate=!0;let T=h.distanceToTriangle(d,p,m);if(T<x&&(g.copy(p),y&&y.copy(m),x=T,_=R,b=w),T<r)return!0}}}}}),xt.releasePrimitive(h),xt.releasePrimitive(d),x===1/0?null:(n.point?n.point.copy(g):n.point=g.clone(),n.distance=x,n.faceIndex=_,i&&(i.point?i.point.copy(y):i.point=y.clone(),i.point.applyMatrix4(_r),g.applyMatrix4(_r),i.distance=g.sub(i.point).length(),i.faceIndex=b),n)}function ic(a,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=a.geometry,n=e.index?e.index.array:null,i=e.attributes.position,r,s,l,o,c=0,u=a._roots;for(let h=0,d=u.length;h<d;h++)r=u[h],s=new Uint32Array(r),l=new Uint16Array(r),o=new Float32Array(r),f(0,c),c+=r.byteLength;function f(h,d,p=!1){let g=h*2;if(l[g+15]===65535){let y=s[h+6],x=l[g+14],_=1/0,b=1/0,M=1/0,S=-1/0,E=-1/0,w=-1/0;for(let A=y,R=y+x;A<R;A++){let P=3*a.resolveTriangleIndex(A);for(let T=0;T<3;T++){let C=P+T;C=n?n[C]:C;let I=i.getX(C),L=i.getY(C),U=i.getZ(C);I<_&&(_=I),I>S&&(S=I),L<b&&(b=L),L>E&&(E=L),U<M&&(M=U),U>w&&(w=U)}}return o[h+0]!==_||o[h+1]!==b||o[h+2]!==M||o[h+3]!==S||o[h+4]!==E||o[h+5]!==w?(o[h+0]=_,o[h+1]=b,o[h+2]=M,o[h+3]=S,o[h+4]=E,o[h+5]=w,!0):!1}else{let y=h+8,x=s[h+6],_=y+d,b=x+d,M=p,S=!1,E=!1;t?M||(S=t.has(_),E=t.has(b),M=!S&&!E):(S=!0,E=!0);let w=M||S,A=M||E,R=!1;w&&(R=f(y,d,M));let P=!1;A&&(P=f(x,d,M));let T=R||P;if(T)for(let C=0;C<3;C++){let I=y+C,L=x+C,U=o[I],Z=o[I+3],ot=o[L],it=o[L+3];o[h+C]=U<ot?U:ot,o[h+C+3]=Z>it?Z:it}return T}}}function rc(a,t,e,n,i,r,s){O.setBuffer(a._roots[t]),ba(0,a,e,n,i,r,s),O.clearBuffer()}function ba(a,t,e,n,i,r,s){let{float32Array:l,uint16Array:o,uint32Array:c}=O,u=a*2;if($(u,o)){let h=Q(a,c),d=nt(u,o);Zl(t,e,n,h,d,i,r,s)}else{let h=st(a);Nt(h,l,n,r,s)&&ba(h,t,e,n,i,r,s);let d=at(a,c);Nt(d,l,n,r,s)&&ba(d,t,e,n,i,r,s)}}var Od=["x","y","z"];function sc(a,t,e,n,i,r){O.setBuffer(a._roots[t]);let s=Ma(0,a,e,n,i,r);return O.clearBuffer(),s}function Ma(a,t,e,n,i,r){let{float32Array:s,uint16Array:l,uint32Array:o}=O,c=a*2;if($(c,l)){let f=Q(a,o),h=nt(c,l);return $l(t,e,n,f,h,i,r)}else{let f=lr(a,o),h=Od[f],p=n.direction[h]>=0,g,m;p?(g=st(a),m=at(a,o)):(g=at(a,o),m=st(a));let x=Nt(g,s,n,i,r)?Ma(g,t,e,n,i,r):null;if(x){let M=x.point[h];if(p?M<=s[m+f]:M>=s[m+f+3])return x}let b=Nt(m,s,n,i,r)?Ma(m,t,e,n,i,r):null;return x&&b?x.distance<=b.distance?x:b:x||b||null}}var vr=new H,yn=new ct,_n=new ct,jn=new D,ac=new J,br=new J;function oc(a,t,e,n){O.setBuffer(a._roots[t]);let i=Sa(0,a,e,n);return O.clearBuffer(),i}function Sa(a,t,e,n,i=null){let{float32Array:r,uint16Array:s,uint32Array:l}=O,o=a*2;if(i===null&&(e.boundingBox||e.computeBoundingBox(),ac.set(e.boundingBox.min,e.boundingBox.max,n),i=ac),$(o,s)){let u=t.geometry,f=u.index,h=u.attributes.position,d=e.index,p=e.attributes.position,g=Q(a,l),m=nt(o,s);if(jn.copy(n).invert(),e.boundsTree)return Y(a,r,br),br.matrix.copy(jn),br.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:x=>br.intersectsBox(x),intersectsTriangle:x=>{x.a.applyMatrix4(n),x.b.applyMatrix4(n),x.c.applyMatrix4(n),x.needsUpdate=!0;for(let _=g,b=m+g;_<b;_++)if(q(_n,3*t.resolveTriangleIndex(_),f,h),_n.needsUpdate=!0,x.intersectsTriangle(_n))return!0;return!1}});for(let y=g,x=m+g;y<x;y++){let _=t.resolveTriangleIndex(y);q(yn,3*_,f,h),yn.a.applyMatrix4(jn),yn.b.applyMatrix4(jn),yn.c.applyMatrix4(jn),yn.needsUpdate=!0;for(let b=0,M=d.count;b<M;b+=3)if(q(_n,b,d,p),_n.needsUpdate=!0,yn.intersectsTriangle(_n))return!0}}else{let u=a+8,f=l[a+6];return Y(u,r,vr),!!(i.intersectsBox(vr)&&Sa(u,t,e,n,i)||(Y(f,r,vr),i.intersectsBox(vr)&&Sa(f,t,e,n,i)))}}var Mr=new D,Ea=new J,Qn=new J,zd=new v,Hd=new v,Vd=new v,Gd=new v;function lc(a,t,e,n={},i={},r=0,s=1/0){t.boundingBox||t.computeBoundingBox(),Ea.set(t.boundingBox.min,t.boundingBox.max,e),Ea.needsUpdate=!0;let l=a.geometry,o=l.attributes.position,c=l.index,u=t.attributes.position,f=t.index,h=xt.getPrimitive(),d=xt.getPrimitive(),p=zd,g=Hd,m=null,y=null;i&&(m=Vd,y=Gd);let x=1/0,_=null,b=null;return Mr.copy(e).invert(),Qn.matrix.copy(Mr),a.shapecast({boundsTraverseOrder:M=>Ea.distanceToBox(M),intersectsBounds:(M,S,E)=>E<x&&E<s?(S&&(Qn.min.copy(M.min),Qn.max.copy(M.max),Qn.needsUpdate=!0),!0):!1,intersectsRange:(M,S)=>{if(t.boundsTree){let E=t.boundsTree;return E.shapecast({boundsTraverseOrder:w=>Qn.distanceToBox(w),intersectsBounds:(w,A,R)=>R<x&&R<s,intersectsRange:(w,A)=>{for(let R=w,P=w+A;R<P;R++){let T=E.resolveTriangleIndex(R);q(d,3*T,f,u),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let C=M,I=M+S;C<I;C++){let L=a.resolveTriangleIndex(C);q(h,3*L,c,o),h.needsUpdate=!0;let U=h.distanceToTriangle(d,p,m);if(U<x&&(g.copy(p),y&&y.copy(m),x=U,_=C,b=R),U<r)return!0}}}})}else{let E=Wt(t);for(let w=0,A=E;w<A;w++){q(d,3*w,f,u),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let R=M,P=M+S;R<P;R++){let T=a.resolveTriangleIndex(R);q(h,3*T,c,o),h.needsUpdate=!0;let C=h.distanceToTriangle(d,p,m);if(C<x&&(g.copy(p),y&&y.copy(m),x=C,_=R,b=w),C<r)return!0}}}}}),xt.releasePrimitive(h),xt.releasePrimitive(d),x===1/0?null:(n.point?n.point.copy(g):n.point=g.clone(),n.distance=x,n.faceIndex=_,i&&(i.point?i.point.copy(y):i.point=y.clone(),i.point.applyMatrix4(Mr),g.applyMatrix4(Mr),i.distance=g.sub(i.point).length(),i.faceIndex=b),n)}function cc(){return typeof SharedArrayBuffer<"u"}var ti=new O.constructor,Sr=new O.constructor,me=new de(()=>new H),vn=new H,bn=new H,wa=new H,Aa=new H,Ta=!1;function uc(a,t,e,n){if(Ta)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");Ta=!0;let i=a._roots,r=t._roots,s,l=0,o=0,c=new D().copy(e).invert();for(let u=0,f=i.length;u<f;u++){ti.setBuffer(i[u]),o=0;let h=me.getPrimitive();Y(0,ti.float32Array,h),h.applyMatrix4(c);for(let d=0,p=r.length;d<p&&(Sr.setBuffer(r[d]),s=zt(0,0,e,c,n,l,o,0,0,h),Sr.clearBuffer(),o+=r[d].length,!s);d++);if(me.releasePrimitive(h),ti.clearBuffer(),l+=i[u].length,s)break}return Ta=!1,s}function zt(a,t,e,n,i,r=0,s=0,l=0,o=0,c=null,u=!1){let f,h;u?(f=Sr,h=ti):(f=ti,h=Sr);let d=f.float32Array,p=f.uint32Array,g=f.uint16Array,m=h.float32Array,y=h.uint32Array,x=h.uint16Array,_=a*2,b=t*2,M=$(_,g),S=$(b,x),E=!1;if(S&&M)u?E=i(Q(t,y),nt(t*2,x),Q(a,p),nt(a*2,g),o,s+t,l,r+a):E=i(Q(a,p),nt(a*2,g),Q(t,y),nt(t*2,x),l,r+a,o,s+t);else if(S){let w=me.getPrimitive();Y(t,m,w),w.applyMatrix4(e);let A=st(a),R=at(a,p);Y(A,d,vn),Y(R,d,bn);let P=w.intersectsBox(vn),T=w.intersectsBox(bn);E=P&&zt(t,A,n,e,i,s,r,o,l+1,w,!u)||T&&zt(t,R,n,e,i,s,r,o,l+1,w,!u),me.releasePrimitive(w)}else{let w=st(t),A=at(t,y);Y(w,m,wa),Y(A,m,Aa);let R=c.intersectsBox(wa),P=c.intersectsBox(Aa);if(R&&P)E=zt(a,w,e,n,i,r,s,l,o+1,c,u)||zt(a,A,e,n,i,r,s,l,o+1,c,u);else if(R)if(M)E=zt(a,w,e,n,i,r,s,l,o+1,c,u);else{let T=me.getPrimitive();T.copy(wa).applyMatrix4(e);let C=st(a),I=at(a,p);Y(C,d,vn),Y(I,d,bn);let L=T.intersectsBox(vn),U=T.intersectsBox(bn);E=L&&zt(w,C,n,e,i,s,r,o,l+1,T,!u)||U&&zt(w,I,n,e,i,s,r,o,l+1,T,!u),me.releasePrimitive(T)}else if(P)if(M)E=zt(a,A,e,n,i,r,s,l,o+1,c,u);else{let T=me.getPrimitive();T.copy(Aa).applyMatrix4(e);let C=st(a),I=at(a,p);Y(C,d,vn),Y(I,d,bn);let L=T.intersectsBox(vn),U=T.intersectsBox(bn);E=L&&zt(A,C,n,e,i,s,r,o,l+1,T,!u)||U&&zt(A,I,n,e,i,s,r,o,l+1,T,!u),me.releasePrimitive(T)}}return E}var Er=new J,hc=new H,Wd={strategy:0,maxDepth:40,maxLeafTris:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null},wr=class a{static serialize(t,e={}){e={cloneBuffers:!0,...e};let n=t.geometry,i=t._roots,r=t._indirectBuffer,s=n.getIndex(),l;return e.cloneBuffers?l={roots:i.map(o=>o.slice()),index:s?s.array.slice():null,indirectBuffer:r?r.slice():null}:l={roots:i,index:s?s.array:null,indirectBuffer:r},l}static deserialize(t,e,n={}){n={setIndex:!0,indirect:!!t.indirectBuffer,...n};let{index:i,roots:r,indirectBuffer:s}=t,l=new a(e,{...n,[sr]:!0});if(l._roots=r,l._indirectBuffer=s||null,n.setIndex){let o=e.getIndex();if(o===null){let c=new X(t.index,1,!1);e.setIndex(c)}else o.array!==i&&(o.array.set(i),o.needsUpdate=!0)}return l}get indirect(){return!!this._indirectBuffer}constructor(t,e={}){if(t.isBufferGeometry){if(t.index&&t.index.isInterleavedBufferAttribute)throw new Error("MeshBVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("MeshBVH: Only BufferGeometries are supported.");if(e=Object.assign({...Wd,[sr]:!1},e),e.useSharedArrayBuffer&&!cc())throw new Error("MeshBVH: SharedArrayBuffer is not available.");this.geometry=t,this._roots=null,this._indirectBuffer=null,e[sr]||(Bl(this,e),!t.boundingBox&&e.setBoundingBox&&(t.boundingBox=this.getBoundingBox(new H))),this.resolveTriangleIndex=e.indirect?n=>this._indirectBuffer[n]:n=>n}refit(t=null){return(this.indirect?ic:Kl)(this,t)}traverse(t,e=0){let n=this._roots[e],i=new Uint32Array(n),r=new Uint16Array(n);s(0);function s(l,o=0){let c=l*2,u=r[c+15]===65535;if(u){let f=i[l+6],h=r[c+14];t(o,u,new Float32Array(n,l*4,6),f,h)}else{let f=l+32/4,h=i[l+6],d=i[l+7];t(o,u,new Float32Array(n,l*4,6),d)||(s(f,o+1),s(h,o+1))}}}raycast(t,e=Je,n=0,i=1/0){let r=this._roots,s=this.geometry,l=[],o=e.isMaterial,c=Array.isArray(e),u=s.groups,f=o?e.side:e,h=this.indirect?rc:jl;for(let d=0,p=r.length;d<p;d++){let g=c?e[u[d].materialIndex].side:f,m=l.length;if(h(this,d,g,t,l,n,i),c){let y=u[d].materialIndex;for(let x=m,_=l.length;x<_;x++)l[x].face.materialIndex=y}}return l}raycastFirst(t,e=Je,n=0,i=1/0){let r=this._roots,s=this.geometry,l=e.isMaterial,o=Array.isArray(e),c=null,u=s.groups,f=l?e.side:e,h=this.indirect?sc:Ql;for(let d=0,p=r.length;d<p;d++){let g=o?e[u[d].materialIndex].side:f,m=h(this,d,g,t,n,i);m!=null&&(c==null||m.distance<c.distance)&&(c=m,o&&(m.face.materialIndex=u[d].materialIndex))}return c}intersectsGeometry(t,e){let n=!1,i=this._roots,r=this.indirect?oc:ec;for(let s=0,l=i.length;s<l&&(n=r(this,s,t,e),!n);s++);return n}shapecast(t){let e=xt.getPrimitive(),n=this.indirect?Jl:ql,{boundsTraverseOrder:i,intersectsBounds:r,intersectsRange:s,intersectsTriangle:l}=t;if(s&&l){let f=s;s=(h,d,p,g,m)=>f(h,d,p,g,m)?!0:n(h,d,this,l,p,g,e)}else s||(l?s=(f,h,d,p)=>n(f,h,this,l,d,p,e):s=(f,h,d)=>d);let o=!1,c=0,u=this._roots;for(let f=0,h=u.length;f<h;f++){let d=u[f];if(o=zl(this,f,r,s,i,c),o)break;c+=d.byteLength}return xt.releasePrimitive(e),o}bvhcast(t,e,n){let{intersectsRanges:i,intersectsTriangles:r}=n,s=xt.getPrimitive(),l=this.geometry.index,o=this.geometry.attributes.position,c=this.indirect?p=>{let g=this.resolveTriangleIndex(p);q(s,g*3,l,o)}:p=>{q(s,p*3,l,o)},u=xt.getPrimitive(),f=t.geometry.index,h=t.geometry.attributes.position,d=t.indirect?p=>{let g=t.resolveTriangleIndex(p);q(u,g*3,f,h)}:p=>{q(u,p*3,f,h)};if(r){let p=(g,m,y,x,_,b,M,S)=>{for(let E=y,w=y+x;E<w;E++){d(E),u.a.applyMatrix4(e),u.b.applyMatrix4(e),u.c.applyMatrix4(e),u.needsUpdate=!0;for(let A=g,R=g+m;A<R;A++)if(c(A),s.needsUpdate=!0,r(s,u,A,E,_,b,M,S))return!0}return!1};if(i){let g=i;i=function(m,y,x,_,b,M,S,E){return g(m,y,x,_,b,M,S,E)?!0:p(m,y,x,_,b,M,S,E)}}else i=p}return uc(this,t,e,i)}intersectsBox(t,e){return Er.set(t.min,t.max,e),Er.needsUpdate=!0,this.shapecast({intersectsBounds:n=>Er.intersectsBox(n),intersectsTriangle:n=>Er.intersectsTriangle(n)})}intersectsSphere(t){return this.shapecast({intersectsBounds:e=>t.intersectsBox(e),intersectsTriangle:e=>e.intersectsSphere(t)})}closestPointToGeometry(t,e,n={},i={},r=0,s=1/0){return(this.indirect?lc:nc)(this,t,e,n,i,r,s)}closestPointToPoint(t,e={},n=0,i=1/0){return Hl(this,t,e,n,i)}getBoundingBox(t){return t.makeEmpty(),this._roots.forEach(n=>{Y(0,new Float32Array(n),hc),t.union(hc)}),t}};function Ra(a,t,e){return a===null?null:(a.point.applyMatrix4(t.matrixWorld),a.distance=a.point.distanceTo(e.ray.origin),a.object=t,a)}var fc=Fi||null,Rx=parseInt(Xi)>=166,Ar=new tn,dc=new v,pc=new D,Xd=wt.prototype.raycast,Yd=fc!==null?fc.prototype.raycast:null,mc=new v,ut=new wt,Tr=[];function gc(a,t){this.isBatchedMesh?qd.call(this,a,t):Kd.call(this,a,t)}function qd(a,t){if(this.boundsTrees){let e=this.boundsTrees,n=this._drawInfo,i=this._drawRanges,r=this.matrixWorld;ut.material=this.material,ut.geometry=this.geometry;let s=ut.geometry.boundsTree,l=ut.geometry.drawRange;ut.geometry.boundingSphere===null&&(ut.geometry.boundingSphere=new j);for(let o=0,c=n.length;o<c;o++){if(!this.getVisibleAt(o))continue;let u=n[o].geometryIndex;if(ut.geometry.boundsTree=e[u],this.getMatrixAt(o,ut.matrixWorld).premultiply(r),!ut.geometry.boundsTree){this.getBoundingBoxAt(u,ut.geometry.boundingBox),this.getBoundingSphereAt(u,ut.geometry.boundingSphere);let f=i[u];ut.geometry.setDrawRange(f.start,f.count)}ut.raycast(a,Tr);for(let f=0,h=Tr.length;f<h;f++){let d=Tr[f];d.object=this,d.batchId=o,t.push(d)}Tr.length=0}ut.geometry.boundsTree=s,ut.geometry.drawRange=l,ut.material=null,ut.geometry=null}else Yd.call(this,a,t)}function Kd(a,t){if(this.geometry.boundsTree){if(this.material===void 0)return;pc.copy(this.matrixWorld).invert(),Ar.copy(a.ray).applyMatrix4(pc),mc.setFromMatrixScale(this.matrixWorld),dc.copy(Ar.direction).multiply(mc);let e=dc.length(),n=a.near/e,i=a.far/e,r=this.geometry.boundsTree;if(a.firstHitOnly===!0){let s=Ra(r.raycastFirst(Ar,this.material,n,i),this,a);s&&t.push(s)}else{let s=r.raycast(Ar,this.material,n,i);for(let l=0,o=s.length;l<o;l++){let c=Ra(s[l],this,a);c&&t.push(c)}}}else Xd.call(this,a,t)}function xc(a={}){return this.boundsTree=new wr(this,a),this.boundsTree}function Zd(a,t,e){let n=a(t);return[n.p[0]-n.dir[1]*e,n.p[1],n.p[2]+n.dir[0]*e]}var ei={impl:null},$d=1.2,ne={routeAt:null,len:0};function _c(a,t){if(t.wx===void 0||t.ws!==t.s){let e=Zd(a,t.s,t.o);t.wx=e[0],t.wy=e[1],t.wz=e[2],t.ws=t.s}}function Ca(a,t,e,n,i){let r=u=>{let f=a(u).p;return(f[0]-e)**2+(f[2]-n)**2},s=i===void 0?0:Math.max(0,i-30),l=i===void 0?t:Math.min(t,i+30),o=s,c=1/0;for(let u=s;u<=l;u+=.5){let f=r(u);f<c&&(c=f,o=u)}for(let u=Math.max(0,o-.5);u<=Math.min(t,o+.5);u+=.05){let f=r(u);f<c&&(c=f,o=u)}return o}var Jd=()=>!!ei.impl&&ei.impl.ready();function Pa(a,t){return _c(a,t),[t.wx,t.wy,t.wz]}function yc(a,t,e,n,i,r,s){let l=Ca(a,t,n,i,s),o=a(l);e.s=l,e.o=(n-o.p[0])*-o.dir[1]+(i-o.p[2])*o.dir[0],e.wx=n,e.wz=i,e.wy=r??o.p[1],e.ws=l}function Ia(a,t,e,n,i,r=40){ne.routeAt=a,ne.len=t,_c(a,e);let s={x:e.wx,y:e.wy,z:e.wz},l=s.x,o=s.z;if(Jd()){let c=ei.impl;if(!c.step(s,n,i)){let u=s.x+n,f=s.z+i,h=a(Ca(a,t,u,f,e.s));if(Math.hypot(u-h.p[0],f-h.p[2])<$d)s.y=c.ground(u,f,s.y,1.3)??h.p[1],s.x=u,s.z=f;else if(!c.slide(s,n,i))return 0}yc(a,t,e,s.x,s.z,s.y,e.s)}else{let c=s.x+n,u=s.z+i,f=Ca(a,t,c,u,e.s),h=a(f),d=(c-h.p[0])*-h.dir[1]+(u-h.p[2])*h.dir[0];if(Math.abs(d)>r||Math.hypot(c-h.p[0],u-h.p[2])>r+1)return 0;yc(a,t,e,c,u,void 0,e.s)}return Math.hypot(e.wx-l,e.wz-o)}wt.prototype.raycast=gc;It.prototype.computeBoundsTree=xc;var bc=.35,ii=.65,jd=.9,Xt={root:null,list:[],at:-1e9};var Cr=a=>{Xt.root=a,Xt.list=[],Xt.at=-1e9},Qd=a=>{for(let t=a;t;t=t.parent)if(!t.visible)return!1;return!0},tp=a=>{let t=Array.isArray(a)?a[0]:a;return!!t&&!(t.transparent&&t.opacity<.9)&&!t.wireframe};function ka(){let a=performance.now();if(Xt.root&&a-Xt.at>2e3){Xt.at=a;let t=[];Xt.root.traverse(e=>{let n=e;if(e.isInstancedMesh&&e.count>400||!n.isMesh||e.isSkinnedMesh||e.userData.noCollide||!tp(n.material)||!Qd(e))return;let i=n.geometry;!i?.attributes?.position||(Array.isArray(n.material)?n.material[0]:n.material).side===Bn||(i.boundingSphere||i.computeBoundingSphere(),!i.boundsTree&&i.attributes.position.count>60&&i.computeBoundsTree(),t.push(e))}),Xt.list=t}return Xt.list}var ni=new sn;ni.firstHitOnly=!0;var vc=new v,ep=new v,Rr=new j,Ht=null;function Pr(a,t,e,n,i,r,s){ni.set(vc.set(a,t,e),ep.set(n,i,r)),ni.near=0,ni.far=s;let l=null;for(let o of ka()){let c=o,u=c.geometry.boundingSphere;if(u&&!o.isInstancedMesh&&(Rr.copy(u).applyMatrix4(o.matrixWorld),Rr.radius<.25||Rr.center.distanceTo(vc)>Rr.radius+s))continue;let f=ni.intersectObject(o,!1);f.length&&(l===null||f[0].distance<l)&&(l=f[0].distance,Ht=o)}return l}var Ir=()=>!!Xt.root&&ka().length>0;function Mn(a,t,e){let n=Pr(a,e+1.2,t,0,-1,0,1.2+jd+.05);return n===null?null:e+1.2-n}function Le(a,t,e){let n=Math.hypot(t,e);if(n<1e-6)return!1;let i=t/n,r=e/n;for(let l of[ii+.05,1.5])if(Pr(a.x,a.y+l,a.z,i,0,r,n+bc)!==null)return!1;let s=Mn(a.x+t,a.z+e,a.y);return s===null||s>a.y+ii?!1:(a.x+=t,a.z+=e,a.y=s,!0)}function np(a,t,e){return Le(a,t,e)||Math.abs(t)>1e-6&&Le(a,t,0)||Math.abs(e)>1e-6&&Le(a,0,e)}ei.impl={ready:Ir,step:Le,slide:np,ground:(a,t,e,n=ii)=>{let i=Mn(a,t,e+Math.max(0,n-ii));return i!==null&&i<=e+n?i:null}};typeof window<"u"&&new URLSearchParams(location.search).has("debug")&&(window.__collide={groundAt:Mn,tryStep:Le,ready:Ir,count:()=>ka().length,top:(a,t)=>{Ht=null;let e=Pr(a,2e3,t,0,-1,0,4e3);return e===null?null:[+(2e3-e).toFixed(2),Ht?.type,Ht?.geometry?.type]},side:a=>{let t=ne.routeAt;return t?[1,-1].map(e=>{let n={s:a,o:0},i=t(a).dir;for(let l=0;l<120;l++)Ia(t,ne.len,n,-i[1]*e*.25,i[0]*e*.25);let r=Pa(t,n),s=t(a).p;return+Math.hypot(r[0]-s[0],r[2]-s[2]).toFixed(1)}):null},walkRoute:()=>{let a=ne.routeAt;if(!a)return"rota yok";let t={s:0,o:0},e=[],n=[];for(let i=.25;i<=ne.len;i+=.25){let r=a(i).p,s=Pa(a,t),l={x:s[0],y:s[1],z:s[2]};Ia(a,ne.len,t,r[0]-l.x,r[2]-l.z),Math.hypot(r[0]-t.wx,r[2]-t.wz)>.05&&(e.push(+i.toFixed(1)),n.length<12&&n.push(i.toFixed(1)+":"+ip(l,r[0]-l.x,r[2]-l.z)),t.s=i,t.o=0,t.ws=void 0,t.wx=void 0)}return{len:ne.len,bad:e.length,why:n}}});function ip(a,t,e){let n=Math.hypot(t,e)||1e-6,i=t/n,r=e/n,s=o=>{let c="";for(let u=o;u&&c.length<60;u=u.parent)c+=(u.name||u.type)+"<";return c};for(let o of[ii+.05,1.5])if(Ht=null,Pr(a.x,a.y+o,a.z,i,0,r,n+bc)!==null)return"wall@"+o+" "+s(Ht)+" "+(Ht?.geometry?.type??"")+JSON.stringify(Ht?.geometry?.parameters??{}).slice(0,80)+" @"+(Ht?Ht.getWorldPosition(new v).toArray().map(c=>c.toFixed(1)).join(","):"")+" mat="+(Ht?.material?.color?.getHexString()??"");let l=Mn(a.x+t,a.z+e,a.y);return l===null?"noground y="+a.y.toFixed(2):"step "+(l-a.y).toFixed(2)}var La=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],kr=class{constructor(t,e,n=.8,i=34,r=2600){this.bas=t;this.adim=e;this.s=n;this.R=i;this.enCok=r;this.h=new Map;this.q=[];this.n=0;this.kenar=new Map;let s={i:0,j:0,y:t[2]};this.h.set("0,0",s),this.q.push(s)}get boyut(){return this.h.size}p(t){return[this.bas[0]+t.i*this.s,this.bas[1]+t.j*this.s,t.y]}ilerle(t){for(;this.n<this.q.length&&this.h.size<this.enCok;){if(!t())return!1;let e=this.q[this.n++],n=this.p(e);for(let i=0;i<4;i++){let r=e.i+La[i][0],s=e.j+La[i][1],l=`${r},${s}`;if(this.h.has(l)||Math.hypot(r,s)*this.s>this.R)continue;let o=this.adim(n,this.bas[0]+r*this.s,this.bas[1]+s*this.s);if(o===null)continue;let c={i:r,j:s,y:o};this.h.set(l,c),this.q.push(c)}}return!0}hucre(t,e){return this.h.get(`${Math.round((t-this.bas[0])/this.s)},${Math.round((e-this.bas[1])/this.s)}`)}at(t,e,n,i=.6){let r=this.hucre(t,e);return r&&Math.abs(r.y-n)<i?r.y:null}yakin(t,e,n,i=4,r=3){let s=i,l=null;for(let o of this.h.values()){let c=this.p(o),u=Math.hypot(c[0]-t,c[1]-e);u<s&&Math.abs(o.y-n)<r&&(s=u,l=c)}return l}gecer(t,e){let n=`${t.i},${t.j},${e.i},${e.j}`,i=this.kenar.get(n);if(i===void 0){let r=this.p(e),s=this.adim(this.p(t),r[0],r[1]);i=s!==null&&Math.abs(s-e.y)<.7,this.kenar.set(n,i)}return i}acik(t,e){let n=Math.max(1,Math.ceil(Math.hypot(e[0]-t[0],e[1]-t[1])/this.s)),i=t;for(let r=1;r<=n;r++){let s=t[0]+(e[0]-t[0])*r/n,l=t[1]+(e[1]-t[1])*r/n,o=this.adim(i,s,l);if(o===null)return!1;i=[s,l,o]}return!0}yol(t,e){let n=this.hucre(t[0],t[1]),i=this.hucre(e[0],e[1]);if(!n||!i)return null;let r=new Map([[n,0]]),s=new Map,l=[n],o=new Set,c=u=>r.get(u)+Math.hypot(u.i-i.i,u.j-i.j);for(;l.length;){let u=0;for(let h=1;h<l.length;h++)c(l[h])<c(l[u])&&(u=h);let f=l.splice(u,1)[0];if(!o.has(f)){if(o.add(f),f===i){let h=[this.p(f)];for(let d=f;d=s.get(d);)h.push(this.p(d));return h.reverse()}for(let[h,d]of La){let p=this.h.get(`${f.i+h},${f.j+d}`);if(!p||o.has(p))continue;let g=r.get(f)+Math.hypot(h,d);g>=(r.get(p)??1/0)||!this.gecer(f,p)||(r.set(p,g),s.set(p,f),l.push(p))}}}return null}};function Mc(a,t,e,[n,i],r=7,s=Dt.length){let l=ta(r),o=x=>x[l()*x.length|0],c=[],u=Dt.map((x,_)=>_).sort(()=>l()-.5).slice(0,s),f=0,h=x=>{let _=u[f++%u.length],b=Dt[_];return{tip:_,olcek:b.cocuk?.9+l()*.15:.965+l()*.07,hiz:0,faz:l(),x:0,z:0,yaw:0,telefon:!1,canta:!b.cocuk&&l()<.3,renk:[o(Ks),b.yasli?o($s):o(Zs),nr[f*5%nr.length],o(Js),o(js),o(Qs)],...x}},d=t.map(x=>a.yakin(x.at[0],x.at[1],x.y??e[2],2.5,x.y===void 0?60:2)).map((x,_)=>({p:x,d:t[_]})).filter(x=>!!x.p);if(!d.length)return c;let p=x=>Dt[x].yasli?"yuruYasli":"yuruRahat",g=(x,_,b)=>{let M=a.at(x,_,b,.8);return M!==null&&[[.4,0],[-.4,0],[0,.4],[0,-.4]].every(([S,E])=>a.at(x+S,_+E,M)!==null)?M:null},m=(x,_)=>{let b=Math.ceil(Math.hypot(_[0]-x[0],_[1]-x[1])/.25),M=x[2];for(let S=1;S<=b;S++){let E=a.at(x[0]+(_[0]-x[0])*S/b,x[1]+(_[1]-x[1])*S/b,M,.5);if(E===null)return!1;M=E}return Math.abs(M-_[2])<.3&&(a.acik?.(x,_)??!0)},y=[];for(let x=0,_=0;x<400&&_<n;x++){let{p:b,d:M}=d[(_*3+(x/8|0))%d.length],S=[];for(let T=0;T<24&&S.length<3;T++){let C=l()*6.28,I=1.9+l()*3,L=b[0]+Math.cos(C)*I,U=b[1]+Math.sin(C)*I,Z=g(L,U,b[2]);if(Z===null||Math.hypot(L-e[0],U-e[1])<3)continue;let ot=[L,U,Z];y.some(it=>Math.abs(it[2]-Z)<2&&Math.hypot(it[0]-L,it[1]-U)<1)||S.length&&(S.some(it=>Math.hypot(it[0]-L,it[1]-U)<1)||!m(S[S.length-1],ot)||!m(ot,S[0]))||S.push(ot)}if(!S.length)continue;_++,y.push(...S);let E=T=>Math.atan2(M.mark[0]-T[0],M.mark[2]-T[1])+(l()-.5)*.4,w=h({klip:"dur",x:S[0][0],z:S[0][1],y:S[0][2]}),A=Dt[w.tip],R=T=>!A.cocuk&&(_+T)%5<2?"foto":A.yasli?T%2?"elArkada":"bak":!A.cocuk&&l()<.12?"mesaj":["goster","bak","elArkada"][l()*(A.cocuk?2:3)|0],P=S.map((T,C)=>R(C));w.prog=ea(S.map((T,C)=>({x:T[0],z:T[1],y:T[2],yaw:E(T),yap:Gn[P[C]](l)})),A.yasli?.55:.8,p(w.tip)),w.yaw=w.prog.isler[0].yaw0,w.telefon=P.some(ir),c.push(w)}for(let x=0,_=0;x<12&&_<i;x++){let b=d[x%d.length].p,M=x%3?d[(x*2+1)%d.length].p:e;if(Math.hypot(b[0]-M[0],b[1]-M[1])<9)continue;let S=a.yol(b,M);if(!S||S.length<8)continue;for(let C=0;C<6;C++)for(let I=1;I<S.length-1;I++){let L=(S[I-1][0]+S[I][0]+S[I+1][0])/3,U=(S[I-1][1]+S[I][1]+S[I+1][1])/3,Z=a.at(L,U,S[I][2]);Z!==null&&(S[I]=[L,U,Z])}let E=S.map(C=>[C[0],C[1]]),w=[0];for(let C=1;C<E.length;C++)w.push(w[C-1]+Math.hypot(E[C][0]-E[C-1][0],E[C][1]-E[C-1][1]));_++;let A=h({klip:"yuruRahat",y:b[2]}),R=Dt[A.tip],P=w[w.length-1];A.klip=p(A.tip),A.yol={pts:E,cum:w,L:P,ys:S.map(C=>C[2])},A.hiz=R.yasli?.6:.85+l()*.2,A.faz=l()*P*2,c.push(A);let T=[];for(let{p:C,d:I}of d){let L=-1,U=3.5;if(E.forEach((oi,li)=>{let za=Math.hypot(oi[0]-C[0],oi[1]-C[1]);za<U&&Math.abs(S[li][2]-C[2])<1.5&&w[li]>1.5&&w[li]<P-1.5&&(U=za,L=li)}),L<1||T.length>2)continue;let Z=T.length%2===1,ot=Z?2*P-w[L]:w[L];if(T.some(oi=>Math.abs(oi.s-ot)<3))continue;let it=Math.atan2(E[L+1][0]-E[L-1][0],E[L+1][1]-E[L-1][1])+(Z?Math.PI:0),ge=Math.atan2(I.mark[0]-E[L][0],I.mark[2]-E[L][1])-it,xe=!R.cocuk&&T.length%2===0?"foto":l()<.5?"goster":"bak";ir(xe)&&(A.telefon=!0),T.push({s:ot,don:Math.atan2(Math.sin(ge),Math.cos(ge)),yap:Gn[xe](l)})}T.length||T.push({s:P/2,don:(l()-.5)*2,yap:Gn.bak(l)}),A.prog=na(P,A.hiz,A.klip,T)}return c}var rp={low:[3,1,3],medium:[5,2,5],high:[6,3,7]},sp=a=>{let t=7;for(let e=0;e<a.length;e++)t=Math.imul(t,31)+a.charCodeAt(e)|0;return Math.abs(t)%99991};function Sc(a,t,e,n,i=""){let r=rp[n],s=Math.min(1,a.boyut/160),l=[];for(let o of e){let c=a.yakin(o.x,o.z,o.y,9,9);c&&l.push({at:[c[0],c[1]],y:c[2],mark:[o.x,o.y,o.z]})}if(l.length<3)for(let[o,c]of[[9,0],[-9,0],[0,9],[0,-9],[6,6],[-6,-6]]){let u=a.yakin(t.x+o,t.z+c,a.bas[2],4,5);u&&l.push({at:[u[0],u[1]],y:u[2],mark:[u[0]+o,u[2]+2,u[1]+c]})}return Mc(a,l,a.bas,[Math.max(1,Math.round(r[0]*s)),Math.round(r[1]*s)],sp(i)+l.length,r[2])}var Ne=window,Fr=new URLSearchParams(location.search),Ba=Fr.has("debug"),Da=a=>{Ba&&(Ne.__zNot=a)};"updateRange"in X.prototype||Object.defineProperty(X.prototype,"updateRange",{get:()=>({offset:0,count:-1})});var ap=60,op=70,lp=Fr.get("q")==="low"||matchMedia("(pointer: coarse)").matches?"low":"medium",Nr=null,Na=!1,Lr=0,si=null,Yt=null,En=[],ai=null,mt=new v,Sn=new v,ri=new j,Oa=[],Ua=new sn,Dr={h:0,s:0,l:0},De=new H;function cp(a,t){let e=a.material;if(/water|deniz|\bsu\b|\bsea\b/i.test(`${a.name} ${e.name}`))return!0;if(!e.color)return!1;De.setFromBufferAttribute(t.attributes.position).applyMatrix4(a.matrixWorld);let n=De.max.x-De.min.x,i=De.max.z-De.min.z;if(De.max.y-De.min.y>.6||Math.min(n,i)<1.2)return!1;let r=e.color;return new G(r.r,r.g,r.b).getHSL(Dr),Dr.h>.42&&Dr.h<.64&&Dr.s>.25}var up=(a,t,e)=>(Ua.set(hp.set(a,e+1.5,t),fp),Ua.far=1.53,Ua.intersectObjects(Oa,!1).length>0),hp=new v,fp=new v(0,-1,0),dp=new v,pp=new v;function mp(a){let t=(r,s)=>{for(let l=s;l&&l!==Object.prototype;l=Object.getPrototypeOf(l))for(let o of Object.getOwnPropertyNames(l))o in r||Object.defineProperty(r,o,{...Object.getOwnPropertyDescriptor(l,o),configurable:!0})},e=null,n=null;if(a.traverse(r=>{let s=r,l=s.material;s.isMesh&&(e??(e=s)),l?.map&&(n??(n=l.map))}),!e)return;let i=e;t(D.prototype,i.matrixWorld),t(v.prototype,i.position),t(lt.prototype,Object.getPrototypeOf(a)),t(It.prototype,Object.getPrototypeOf(i.geometry)),t(X.prototype,Object.getPrototypeOf(i.geometry.attributes.position)),n&&t(Et.prototype,Object.getPrototypeOf(n)),"updateRanges"in Et.prototype||Object.defineProperties(Et.prototype,{mipmapsAutoUpdate:{value:!0,writable:!0},updateRanges:{get:()=>[]},clearUpdateRanges:{value:()=>{}}}),"encoding"in Et.prototype||Object.defineProperty(Et.prototype,"encoding",{get(){return this.colorSpace===Ct?3001:3e3}})}function*gp(a){let t=new Ae,e=[],n=i=>{for(let r=i;r;r=r.parent)if(!r.visible)return!1;return!0};a.traverse(i=>{let r=i;r.isMesh&&!r.isSkinnedMesh&&r.geometry?.attributes?.position&&n(r)&&e.push(r)});for(let i of e){let r=i.geometry,s=i,l=r.attributes.position;if(l.count<3||(r.boundingSphere||r.computeBoundingSphere(),!s.isInstancedMesh&&(ri.copy(r.boundingSphere).applyMatrix4(i.matrixWorld),!(ri.radius>=.25)||Math.hypot(ri.center.x-mt.x,ri.center.z-mt.z)-ri.radius>ap)))continue;let o=new It;o.setAttribute("position",l),r.index&&o.setIndex(new X(r.index.array.slice(),1)),o.setDrawRange(r.drawRange.start,r.drawRange.count),o.boundingSphere=r.boundingSphere.clone(),l.count>60&&o.computeBoundsTree();let c=s.isInstancedMesh?new Te(o,void 0,s.count):new wt(o);s.isInstancedMesh&&(c.instanceMatrix=s.instanceMatrix),c.material=Array.isArray(i.material)?i.material[0]:i.material,c.userData.noCollide=i.userData.noCollide,c.matrixAutoUpdate=c.matrixWorldAutoUpdate=!1,c.matrixWorld.copy(i.matrixWorld),!s.isInstancedMesh&&!Array.isArray(i.material)&&cp(i,o)?(c.material=new we({side:Pe}),Oa.push(c)):t.add(c),yield}return t}function*xp(a){mt.copy(Sn),pp.copy(Sn),Oa=[];let t=yield*gp(a);if(Cr(t),Da(`ayna ${t.children.length}`),yield,!Ir())return;let e=null;for(let s=0;s<=5&&e===null;s+=1)e=Mn(mt.x,mt.z,mt.y-1-s);if(Da(`g\xF6z ${mt.toArray().map(s=>s.toFixed(1))} zemin ${e}`),e===null||mt.y-e>5.5||mt.y-e<.9)return;yield;let n=new kr([mt.x,mt.z,e],(s,l,o)=>{let c={x:s[0],y:s[2],z:s[1]};return Le(c,l-s[0],o-s[1])&&!up(c.x,c.z,c.y)?c.y:null});for(;!n.ilerle(()=>performance.now()<Fa);)yield;if(Da(`g\xF6z ${mt.toArray().map(s=>s.toFixed(1))} zemin ${e} alan ${n.boyut}`),n.boyut<40)return;let i=Sc(n,mt,[],lp,location.pathname+(Fr.get("mekan")??""));if(!i.length)return;En=i,Yt=new rr(En,!1),a.add(Yt.grup),Ba&&(Ne.__ziyaret=En,Ne.__zGrup=Yt.grup);let r=0;if(a.traverse(s=>{s.isLight&&s.visible&&(r+=s.intensity)}),r<.3&&!a.environment){ai=new Ae;let s=new Wi("#ffeccf",1.8);s.position.set(40,60,30),ai.add(new Gi("#dfe9f2","#8a7a64",1.9),s),a.add(ai)}}var Fa=0,Ec=0,wc=()=>{};function Ur(){Yt?.grup.removeFromParent(),Yt?.birak(),ai?.removeFromParent(),Yt=null,ai=null,En=[],si=null,Cr(null)}function yp(a,t){let e=performance.now();if(a!==Nr){let r=0;if(a.traverse(s=>{s.isMesh&&r++}),r<8)return;Nr&&Ur(),Nr=a,mp(a),Lr=e+1500}let n=t.matrixWorld.elements;Sn.set(n[12],n[13],n[14]);let i=Math.hypot(n[8],n[10])||1;if(dp.set(-n[8]/i,0,-n[10]/i),Yt){if(Math.hypot(Sn.x-mt.x,Sn.z-mt.z)>op||Math.abs(Sn.y-mt.y)>25){Ur(),Lr=e+1e3;return}for(let s of Yt.grup.children)s.raycast!==wc&&(s.raycast=wc);let r=Ba&&Ne.__ziyaretBak;if(r){let s=En[r[0]%En.length],l=Wn(s,e/1e3,Vn()),o=l.yaw+r[2];t.position.set(l.x+Math.sin(o)*r[1],l.y+1.6,l.z+Math.cos(o)*r[1]),t.lookAt(l.x,l.y+1.05,l.z),t.updateMatrixWorld()}t.updateMatrixWorld(),Yt.kare(e/1e3,t);return}if(!si){if(e<Lr)return;si=xp(a)}Fa=e+Math.max(3,Math.min(40,(e-Ec)*.15)),Ec=e;do if(si.next().done){si=null,Cr(null),Lr=e+4e3;break}while(performance.now()<Fa)}function _p(a){let t=0,e=0,n=0,i=0,r=0,s=8e3;return()=>{let l=performance.now(),o=l-t;if(o<4)return;if(t=l,o>1e3||document.hidden||a.xr?.isPresenting){e=n=0;return}if(s>0){s-=o;return}if(e+=o,n++,e<2500)return;let c=n*1e3/e;if(e=n=0,c>=26){i=0;return}if(++i<2||r>=3||!a.getPixelRatio||!a.setPixelRatio)return;let u=a.getPixelRatio();i=0,r++,s=3e3,u>.5&&a.setPixelRatio(Math.max(.5,u*.75))}}function vp(a){let t=Fr.has("q")?null:_p(a),e=a.render;a.render=function(n,i){if(t?.(),!Na&&n?.isScene&&i?.isPerspectiveCamera)try{yp(n,i)}catch(r){Na=!0;try{Ur()}catch{}console.warn("ziyaret\xE7iler kapat\u0131ld\u0131",r)}if(!Yt||n!==Nr)return e.call(this,n,i);try{return e.call(this,n,i)}catch(r){return Na=!0,Ur(),console.warn("ziyaret\xE7iler kapat\u0131ld\u0131",r),e.call(this,n,i)}}}var bp=Ne.__THREE_DEVTOOLS__??(Ne.__THREE_DEVTOOLS__=new EventTarget);bp.addEventListener("observe",a=>{let t=a.detail;t?.isWebGLRenderer&&vp(t)});})();
