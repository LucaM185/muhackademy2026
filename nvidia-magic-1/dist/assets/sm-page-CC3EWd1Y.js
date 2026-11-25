import{$ as e,A as t,B as n,D as r,E as i,F as a,G as o,H as s,I as c,J as l,K as u,L as d,M as f,N as p,R as m,S as h,W as g,X as _,Y as v,Z as y,_ as ee,a as te,b,c as ne,d as re,g as x,h as S,i as ie,j as C,k as w,m as T,n as E,o as ae,p as D,q as O,r as k,s as oe,u as A,x as j,y as M,z as N}from"./render-performance-CrZQPUxh.js";var P={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},F=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},se=new a(-1,1,1,-1,0,1),ce=new class extends D{constructor(){super(),this.setAttribute(`position`,new j([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new j([0,2,0,0,2,0],2))}},I=class{constructor(e){this._mesh=new C(ce,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,se)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},le=class extends F{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof o?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=v.clone(e.uniforms),this.material=new o({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new I(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},L=class extends F{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},ue=class extends F{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},de=class{constructor(t,n){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),n===void 0){let r=t.getSize(new _);this._width=r.width,this._height=r.height,n=new e(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:i}),n.texture.name=`EffectComposer.rt1`}else this._width=n.width,this._height=n.height;this.renderTarget1=n,this.renderTarget2=n.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new le(P),this.copyPass.material.blending=0,this.timer=new O}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,4294967295)}this.swapBuffers()}L!==void 0&&(r instanceof L?n=!0:r instanceof ue&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new _);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},R={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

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

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},fe=class extends F{constructor(){super(),this.isOutputPass=!0,this.uniforms=v.clone(R.uniforms),this.material=new n({name:R.name,uniforms:this.uniforms,vertexShader:R.vertexShader,fragmentShader:R.fragmentShader}),this._fsQuad=new I(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ee.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},pe=class extends F{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new x}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},z={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new x(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},me=class t extends F{constructor(t,n=1,r,a){super(),this.strength=n,this.radius=r,this.threshold=a,this.resolution=t===void 0?new _(256,256):new _(t.x,t.y),this.clearColor=new x(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),c=Math.round(this.resolution.y/2);this.renderTargetBright=new e(s,c,{type:i,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let t=0;t<this.nMips;t++){let n=new e(s,c,{type:i,depthBuffer:!1});n.texture.name=`UnrealBloomPass.h`+t,n.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(n);let r=new e(s,c,{type:i,depthBuffer:!1});r.texture.name=`UnrealBloomPass.v`+t,r.texture.generateMipmaps=!1,this.renderTargetsVertical.push(r),s=Math.round(s/2),c=Math.round(c/2)}let l=z;this.highPassUniforms=v.clone(l.uniforms),this.highPassUniforms.luminosityThreshold.value=a,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new o({uniforms:this.highPassUniforms,vertexShader:l.vertexShader,fragmentShader:l.fragmentShader}),this.separableBlurMaterials=[];let u=[6,10,14,18,22];s=Math.round(this.resolution.x/2),c=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(u[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new _(1/s,1/c),s=Math.round(s/2),c=Math.round(c/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=n,this.compositeMaterial.uniforms.bloomRadius.value=.1;let d=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=d,this.bloomTintColors=[new y(1,1,1),new y(1,1,1),new y(1,1,1),new y(1,1,1),new y(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=v.clone(P.uniforms),this.blendMaterial=new o({uniforms:this.copyUniforms,vertexShader:P.vertexShader,fragmentShader:P.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new x,this._oldClearAlpha=1,this._basic=new f,this._fsQuad=new I(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new _(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(e,n,r,i,a){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),a&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=t.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[n]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=t.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[n]),e.clear(),this._fsQuad.render(e),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(r),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new o({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new _(.5,.5)},direction:{value:new _(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new o({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};me.BlurDirectionX=new _(1,0),me.BlurDirectionY=new _(0,1);var he={issue:`issue`,wait:`waiting`,latency:`latency`,x:`copy`,w:`copy`,compute:`compute`,result:`reduce`,store:`store`,hold:`held in registers`};function ge(e,t){let n=t.squeeze??[],r=[[0,0],...n,[t.totalCycles,1]],i=(e,t,n)=>{for(let i=1;i<r.length;i++){let[a,o]=[r[i-1],r[i]];if(e<=o[t]||i===r.length-1)return a[n]+(e-a[t])/(o[t]-a[t])*(o[n]-a[n])}return e},a=e=>i(e,0,1),o=e=>i(e,1,0),s=e=>`${a(e)*100}%`,c=[],l=[],u=[];e.classList.add(`tl`);let d=document.createElement(`div`);d.className=`tl-grid`;for(let e of t.ticks){let t=document.createElement(`i`);t.style.left=s(e),d.append(t)}for(let[e]of n){let t=document.createElement(`i`);t.style.left=s(e),t.className=`break`,d.append(t)}e.append(d);let f=t=>{let n=document.createElement(`div`);n.className=`tl-divider`,n.innerHTML=`<span>${t}</span>`,e.append(n)},p=(t,n)=>{let r=document.createElement(`div`);r.className=`tl-row ${n}`,r.style.setProperty(`--row`,t.color);let i=document.createElement(`span`);i.className=`tl-name`,i.innerHTML=`<i></i>${t.name}`;let o=document.createElement(`span`);o.className=`tl-state`;let d=document.createElement(`div`);if(d.className=`tl-track`,t.empty){let e=document.createElement(`em`);e.textContent=t.empty,d.append(e)}for(let e of t.segments){let n=document.createElement(`i`);n.className=`tl-seg ${e.kind}`,n.style.left=s(e.start),n.style.width=`${(a(e.end)-a(e.start))*100}%`,e.color&&n.style.setProperty(`--c`,e.color);let r=e.end-e.start;if(n.title=`${t.name} · ${e.label||he[e.kind]} · cycles ${e.start}–${e.end} (${r})`,e.label){let t=document.createElement(`span`);t.textContent=e.label,n.append(t)}d.append(n),c.push({element:n,start:e.start,end:e.end,fill:-1,now:!1})}r.append(i,o,d),e.append(r),l.push(r),u.push(o)};f(`Hardware`),t.hardware.forEach(e=>p(e,`hw`)),f(`Warps`),t.warps.forEach(e=>p(e,`warp`));let m=document.createElement(`div`);m.className=`tl-axis`;for(let e of t.ticks){let n=document.createElement(`span`);n.style.left=s(e),n.textContent=e===t.ticks[t.ticks.length-1]?`${e} cycles`:String(e),m.append(n)}e.append(m);let h=document.createElement(`div`);h.className=`tl-playhead`,h.setAttribute(`aria-hidden`,`true`);let g=document.createElement(`b`);if(h.append(g),e.append(h),t.onSeek){e.classList.add(`seekable`);let n=n=>{let r=e.querySelector(`.tl-track`).getBoundingClientRect(),i=Math.min(1,Math.max(0,(n.clientX-r.left)/r.width));t.onSeek?.(o(i))};e.addEventListener(`pointerdown`,t=>{let r=e.querySelector(`.tl-track`).getBoundingClientRect();t.clientX<r.left-4||(e.setPointerCapture(t.pointerId),n(t))}),e.addEventListener(`pointermove`,t=>{e.hasPointerCapture(t.pointerId)&&n(t)})}let _=Array.from(e.querySelectorAll(`.tl-seg span`)),v=()=>{for(let e of _)e.style.visibility=e.scrollWidth>e.clientWidth+1?`hidden`:``};new ResizeObserver(v).observe(e),document.fonts?.ready.then(v);let y=``;return{update(t,n){let r=t>=0,i=Math.max(0,t);e.classList.toggle(`before`,!r);for(let e of c){let t=Math.round(Math.min(1,Math.max(0,(i-e.start)/(e.end-e.start)))*1e3)/10;t!==e.fill&&(e.fill=t,e.element.style.setProperty(`--fill`,`${t}%`));let n=r&&i>=e.start&&i<e.end;n!==e.now&&(e.now=n,e.element.classList.toggle(`now`,n))}e.style.setProperty(`--p`,String(a(i))),h.classList.toggle(`flip`,a(i)>.88);let o=`cycle ${Math.floor(i)}`;o!==y&&(g.textContent=y=o),n.forEach((e,t)=>{u[t].textContent!==e.text&&(u[t].textContent=e.text),l[t].classList.toggle(`active`,!!e.active),l[t].classList.toggle(`dim`,!!e.dim)})}}}function _e(e,t,n,r,i){let a=Math.max(200,n.right-n.left),o=Math.max(160,n.bottom-n.top);e.aspect=r/i,e.zoom=1,e.clearViewOffset(),e.updateProjectionMatrix(),e.updateMatrixWorld();let s=new A,c=new y;for(let n of[t.min.x,t.max.x])for(let r of[t.min.y,t.max.y])for(let i of[t.min.z,t.max.z])c.set(n,r,i).project(e),s.expandByPoint(new _(c.x,c.y));let l=Math.min(a/((s.max.x-s.min.x)/2*r),o/((s.max.y-s.min.y)/2*i)),u=((s.min.x+s.max.x)/2*l+1)/2*r,d=(1-(s.min.y+s.max.y)/2*l)/2*i;e.zoom=l,e.setViewOffset(r,i,u-(n.left+n.right)/2,d-(n.top+n.bottom)/2,r,i),e.updateProjectionMatrix()}var ve=new x(`#4c8dff`),ye=new x(`#f2a24a`),be=new x(`#3ddc97`),xe=new x(`#c8f06a`),Se=new x(`#6d7a8c`),B=[`#c8f06a`,`#6dc8ff`,`#d28cff`,`#ff7fa7`,`#ffc857`,`#58e1c1`,`#ff8c69`,`#8ea1ff`,`#9ee85f`,`#57b8ff`,`#e889ff`,`#ffad5c`].map(e=>new x(e)),Ce=-4.6,V=-.45,H=5.7,U=.3,we=U-H/2,W=.3,Te=3,Ee=-2.3,De=.3,Oe=3.6,ke=-2.1,Ae=-3.3,je=9.6/2,Me=4.300000000000001,Ne=H/4,G=e=>we+(e+.5)*Ne,Pe=3.2,Fe=5.9,K=6.4,Ie=.02,Le=-8.6,q=-7.45,J=-2,Re=7.3,ze=[new y(q,-.6,-4.7),new y(q,-.1,-4.25),new y(q,.3,-3.6),new y(q,.36,-2.64)];function Y(e,t=.5,n=.55){return new p({color:e,roughness:t,metalness:n})}function Be(){let e=new p({color:987670,roughness:.38,metalness:.35});return e.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
#ifdef USE_COLOR
  totalEmissiveRadiance += vColor.rgb;
#endif`)},e}var Ve=Be(),He=new y,X=class{positions;mesh;tops;matrix=new t;color=new x;scale=new y(1,1,1);quaternion=new N;heights;matricesDirty=!1;constructor(e,t,n,r){this.positions=t;let i=new E(n.x,n.y,n.z,2,r);i.translate(0,n.y/2,0),this.mesh=new w(i,Ve,t.length),this.mesh.instanceMatrix.setUsage(b),this.heights=new Float32Array(t.length).fill(1),this.tops=t.map(e=>new y(e.x,e.y+n.y,e.z)),t.forEach((e,t)=>{this.mesh.setMatrixAt(t,this.matrix.makeTranslation(e)),this.mesh.setColorAt(t,this.color.setRGB(0,0,0))}),e.add(this.mesh)}get count(){return this.positions.length}set(e,t,n,r=1){this.mesh.setColorAt(e,this.color.copy(t).multiplyScalar(n)),Math.abs(this.heights[e]-r)>.001&&(this.heights[e]=r,this.scale.set(1,Math.max(.02,r),1),this.matrix.compose(this.positions[e],this.quaternion,this.scale),this.mesh.setMatrixAt(e,this.matrix),this.matricesDirty=!0)}commit(){this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0),this.matricesDirty&&(this.mesh.instanceMatrix.needsUpdate=!0),this.matricesDirty=!1}},Ue=class{capacity;mesh;matrix=new t;color=new x;scale=new y;quaternion=new N;count=0;constructor(e,t){this.capacity=t,this.mesh=new w(new u(.09,14,10),Ve,t),this.mesh.instanceMatrix.setUsage(b),this.mesh.frustumCulled=!1,this.mesh.setColorAt(0,this.color.setRGB(0,0,0)),e.add(this.mesh)}begin(){this.count=0}add(e,t,n,r=1){this.count>=this.capacity||(this.scale.setScalar(r),this.matrix.compose(e,this.quaternion,this.scale),this.mesh.setMatrixAt(this.count,this.matrix),this.mesh.setColorAt(this.count,this.color.copy(t).multiplyScalar(n)),this.count++)}trail(e,t,n,r,i=1){if(!(t<=0||t>=1))for(let a=0;a<4;a++){let o=t-a*.035;if(o<=0)break;this.add(e.getPointAt(o,He),n,r*(1-a*.24),i*(1-a*.2))}}end(){this.mesh.count=this.count,this.mesh.instanceMatrix.needsUpdate=!0,this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0)}};function We(e,t,n){return new m(e,new y((e.x+t.x)/2,Math.max(e.y,t.y)+n,(e.z+t.z)/2),t)}var Ge=[],Ke=360;function Z(e,t,n,r,i,a,o,{size:c=.17,align:l=`left`,color:u=`rgba(186, 198, 214, .62)`,weight:p=500}={}){let m=document.createElement(`canvas`);m.width=Math.round(n*Ke),m.height=Math.round(r*Ke);let h=m.getContext(`2d`),g=new T(m);g.colorSpace=s,g.anisotropy=8;let _=()=>{h.clearRect(0,0,m.width,m.height),h.fillStyle=u,h.font=`${p} ${c*Ke}px "IBM Plex Mono", ui-monospace, monospace`,h.textAlign=l,h.textBaseline=`middle`;let e=c*Ke*1.28,n=l===`left`?0:l===`right`?m.width:m.width/2,r=m.height/2-(t.length-1)*e/2;t.forEach((t,i)=>h.fillText(t,n,r+i*e)),g.needsUpdate=!0};_(),Ge.push(_);let v=new C(new d(n,r),new f({map:g,transparent:!0,depthWrite:!1,toneMapped:!1}));v.rotation.x=-Math.PI/2,v.position.set(i,a+.004,o),e.add(v)}function qe(){for(let e of Ge)e()}function Q(e,t,n,r,i,a,o,s=0,c=.08){let l=new C(new E(t,n,r,3,Math.min(c,n/2-.001)),o);return l.position.set(i,s+n/2,a),e.add(l),l}function Je(e,t,n,r,i){let a=(n-t)/e;return Array.from({length:e},(e,n)=>new y(t+a*(n+.5),r,i))}function Ye(e,t,n,r,i=!1,a=[]){return Xe(e,t,n,r,.5,+!!i,a)}function Xe(e,t,n,r,i,a,o){let s=document.createElement(`div`);s.className=`tag ${r}`,s.innerHTML=t;let c=new k(s);return c.position.copy(n),c.center.set(i,a),e.add(c),{element:s,phases:o}}function Ze(e,t,n,r,i,a=[]){return Xe(e,t,n,r,+(i===`left`),.5,a)}function Qe(e,t,n,r,i){let a=document.createElement(`div`);a.className=`callout ${r}`,a.innerHTML=t;let o=new k(a);return o.position.copy(n),o.center.set(.5,1),e.add(o),{element:a,phases:i}}function $e(e,t,n){for(let e of t)e.element.classList.toggle(`on`,e.phases.includes(n));for(let t of e)t.element.classList.toggle(`aside`,t.phases.includes(n))}var et=new x(`#dfe7f2`),tt=70;function nt(e,t,n,r){let i=Math.max(...n.map(e=>e.land)),a=t>0&&t<i;if(e.tma.emissiveIntensity=a?.12:.02,e.link.opacity=a?.3:.08,!(t<=0)){for(let n=0;n<3;n++)e.beads.trail(e.requestPath,(t-n*4)/90,et,.7,.55);n.forEach((n,i)=>{e.beads.trail(r[i],(t-(n.land-tt))/tt,n.color,.75,.8)})}}function rt(e,t){return Math.min(1,Math.max(0,(e-(t.land-t.span))/t.span))}var it=e=>e%4;function at(e,t){let n=t.reduce((e,t)=>e+t.rows,0),r=(5.25-De*(t.length-1))/n,i=[],a=Ee+r/2;return{shared:t.map(n=>{let o=Array.from({length:n.rows},(e,t)=>a+t*r);i.push(o),a+=n.rows*r+De;let s=n.color.getHexString();Z(e,[n.letter],.4,.4,-5.84,W,(o[0]+o[o.length-1])/2,{size:.24,align:`center`,color:`#${s}`});let c=2.3000000000000003/Math.max(...t.map(e=>e.cols)),l=c*n.cols,u=-8.799999999999999/2-l/2;return new X(e,o.flatMap(e=>Je(n.cols,u,u+l,W,e)),new y(c*.8,.22,Math.min(.38,r*.78)),.03)}),groupRowZ:i}}var ot=-5.87,st=-5.47,ct=-5.1899999999999995,lt=-2.2399999999999998,ut=-1.9999999999999998,dt=2.6500000000000004;function ft(e,t,n){let[r,i,a]=t,o=4.23/i.rows,s=Array.from({length:i.rows},(e,t)=>ut+(t+.5)*o),c=n.groupCols??1,l=i.cols/c,u=c>1?.06:0,d=(1.94-u*(l-1))/i.cols,f=Array.from({length:i.cols},(e,t)=>ct+(t+.5)*d+Math.floor(t/c)*u),p=o*.78,m=d*(c>1?.78:.8),h=Math.min(.03,m/2-.004),g=[new X(e,s.map(e=>new y(st,W,e)),new y(c>1?.12:.26,.22,p),.03),new X(e,s.flatMap(e=>f.map(t=>new y(t,W,e))),new y(m,.22,p),h),new X(e,f.map(e=>new y(e,W,dt)),new y(c>1?m*.4:m,.22,.34),c>1?.01:h)],_=`rgba(186, 198, 214, .7)`;return n.rows.forEach((t,n)=>Z(e,[t],.46,.3,ot,W,s[n],{size:.11,align:`right`,color:_})),n.cols.forEach((t,r)=>{let i=n.colColors?.[r],a=(f[r*c]+f[(r+1)*c-1])/2;Z(e,[t],d*c+.1,.24,a,W,lt,{size:.1,align:`center`,color:i?`#${i.getHexString()}`:_})}),Z(e,[r.letter],.3,.24,st,W,lt,{size:.17,align:`center`,color:`#${r.color.getHexString()}`}),Z(e,[a.letter],.3,.3,st,W,dt,{size:.17,align:`center`,color:`#${a.color.getHexString()}`}),{shared:g,groupRowZ:[s,s,[dt]]}}function pt(e){let t=new g;t.background=new x(460811),t.fog=new h(460811,30,60),t.add(new r(12899046,658448,.85));let n=new M(16774376,2.5);n.position.set(6,14,9),t.add(n);let i=new M(8365823,1);i.position.set(-9,6,-12),t.add(i);let a=document.createElement(`canvas`);a.width=a.height=256;let o=a.getContext(`2d`),c=o.createRadialGradient(128,128,0,128,128,128);c.addColorStop(0,`rgba(46, 58, 74, .55)`),c.addColorStop(.55,`rgba(22, 28, 38, .28)`),c.addColorStop(1,`rgba(7, 8, 11, 0)`),o.fillStyle=c,o.fillRect(0,0,256,256);let m=new T(a);m.colorSpace=s;let _=new C(new d(38,26),new f({map:m,transparent:!0,depthWrite:!1}));_.rotation.x=-Math.PI/2,_.position.set(-1.2999999999999998/2,-.32,0),t.add(_),Q(t,15.899999999999999,.22,7.9,-1.2999999999999998/2,-.10000000000000009/2,Y(1185308,.6,.4),-.22,.16);let v=Y(2436666,.48,.5);Q(t,Te,W,H,Ce,U,v,0,.1);let ee=new p({color:2502459,roughness:.4,metalness:.6,emissive:ye,emissiveIntensity:0});Q(t,1.1,.46,1.25,q,J,ee,0,.1),Z(t,[`TMA`],1,.4,q,.46,J,{size:.24,align:`center`,color:`rgba(214, 222, 234, .75)`});let te=new S([...ze,new y(q,.3,J)],!1,`centripetal`);t.add(new C(new l(te,32,.2,18,!1),new p({color:1777961,roughness:.25,metalness:.4,transparent:!0,opacity:.55})));let b=new f({color:ye,transparent:!0,opacity:.08,toneMapped:!1});t.add(new C(new l(te,32,.05,8,!1),b)),Z(t,[`↕ L2`],1.2,.4,-6.45,-.22,-4.35,{size:.24,color:`rgba(170, 182, 198, .65)`});let ne=new S([new y(q,.62,J),...[...ze].reverse()],!1,`centripetal`),ie=e=>new S([...ze,new y(q,.66,J),new y(-6.35,.7,e.z),new y(e.x-.25,.62,e.z),e],!1,`centripetal`),{shared:w,groupRowZ:E}=e.matvec?ft(t,e.shared,e.matvec):at(t,e.shared);Q(t,Oe,W,H,V,U,v,0,.1);let ae=4.85/Math.max(1,e.warps-1),D=e=>ke+e*ae,O=Math.min(.32,ae*.66),k=.32999999999999996,oe=new X(t,Array.from({length:e.warps},(e,t)=>new y(V,W,D(t))),new y(3.3000000000000003,.03,ae*.8),.015),A=1.4/e.operands.reduce((e,t)=>e+t.count,0),j=0,N=e.operands.map(n=>{let r=-1.9+j*A;return j+=n.count,new X(t,Array.from({length:e.warps},(e,t)=>Je(n.count,r,r+n.count*A,k,D(t))).flat(),new y(A*.72,.12,O),.03)}),P=new X(t,Array.from({length:e.warps},(t,n)=>Je(e.accumulators,-.15000000000000002,1.07,k,D(n))).flat(),new y(1.22/e.accumulators*.8,.42,O),.03);for(let n=0;n<e.warps;n++){let r=e.warpLabel?.(n)??`W${n}`,i=r.length>3?.105:e.warps>8?.13:.15;Z(t,[r],.5,.3,-2.0500000000000003,W,D(n),{size:i,align:`right`,color:`#${B[n].getHexString()}`})}let F=new p({color:2897218,roughness:.42,metalness:.5,emissive:xe,emissiveIntensity:0});Q(t,3.3000000000000003,.26,.95,V,Ae,F,0,.08);let se=Math.ceil(e.warps/4),ce=[],I=[];for(let n=0;n<e.warps;n++){let e=new p({color:B[n].clone().multiplyScalar(.3),emissive:B[n],emissiveIntensity:0,roughness:.3,metalness:.2}),r=new C(new u(se>2?.1:.12,20,14),e),i=Math.floor(n/4);r.position.set(-1.65+it(n)*.8,.38,Ae-(se-1)*.3/2+i*.3),t.add(r),ce.push(e),I.push(r)}Q(t,Me,W,H,je,U,v,0,.1);let le=Y(2897476,.5,.5),L=.32,ue=[],de=[],R=!!e.pipelinedTensor,fe=2.75,pe=R?5.930000000000001:6.8500000000000005,z=R?.38:L;if(R){Q(t,.86,.08,5.5,K,U,Y(3292492,.45,.55),W,.04);for(let e=0;e<3;e++)Z(t,[`▼`],.3,.2,K,z,(G(e)+G(e+1))/2,{size:.12,align:`center`,color:`rgba(200, 240, 106, .55)`})}for(let e=0;e<4;e++){let n=G(e);Q(t,pe-fe,Ie,1.205,(fe+pe)/2,n,le,W,.01),Z(t,[`SP${e}`],.46,.3,2.9499999999999997,L,n,{size:.14,align:`center`,color:`rgba(170, 182, 198, .6)`}),ue.push(new X(t,Je(32,Pe,Fe,L,n),new y(.084375*.68,.16,.72),.02));let r=new p({color:2699322,roughness:.55,metalness:.5,emissive:xe,emissiveIntensity:0});Q(t,.72,.2,R?.9:.95,K,n,r,z,.05),Z(t,[R?`S${e+1}`:`TC${e}`],.6,.3,K,z+.2,n,{size:.14,align:`center`,color:`rgba(150, 162, 178, .55)`}),de.push(r)}return{scene:t,shared:w,owners:oe,operands:N,accumulators:P,tokens:ce,tokenMeshes:I,scheduler:F,lanes:ue,tensor:de,beads:new Ue(t,320),tma:ee,link:b,requestPath:ne,inbound:ie,at:{sharedX:Ce,registerX:V,tmaX:q,tmaZ:J,lanesX:9.100000000000001/2,tensorX:K,front:3.27,schedulerZ:Ae,lanesBack:we,sharedRowZ:(e,t)=>E[e][t],laneRowZ:G,bandOut:e=>new y(1.2,.42999999999999994,D(e)),laneIn:e=>new y(3.1,.44,G(e)),tensorTop:e=>new y(K,z+.25,G(e))},bounds:new re(new y(Le,-.3,-4.5),new y(Re,.9,4.4)),center:new y(-1.2999999999999998/2,0,-.10000000000000009/2)}}function mt(e,t){let n=e[0];for(let r of e)t>=r.t&&(n=r);return n}function ht(e){let t=matchMedia(`(prefers-reduced-motion: reduce)`).matches,n=$(`#viewport`),r=new ne({antialias:!0,powerPreference:`high-performance`});r.setPixelRatio(Math.min(devicePixelRatio,2)),r.outputColorSpace=s,r.toneMapping=4,r.toneMappingExposure=1.05,n.appendChild(r.domElement);let i=new ie;i.domElement.id=`labels`,n.appendChild(i.domElement);let a=e.scene,o=new oe(r);a.environment=o.fromScene(new te,.04).texture,a.environmentIntensity=.45,o.dispose(),document.fonts?.ready.then(qe);let l=new c(30,1,.1,160);l.position.copy(e.center).add(new y(2.6,10,16.5));let u=new ae(l,r.domElement);u.target.copy(e.center),u.enableDamping=!0,u.dampingFactor=.08,u.minDistance=10,u.maxDistance=60,u.maxPolarAngle=Math.PI*.46,u.update();let d=new de(r);d.addPass(new pe(a,l));let f=new me(new _(1,1),.14,.4,.9);d.addPass(f),d.addPass(new fe);let p=$(`#play`),m=$(`#scrub`),h=$(`#clock`),g=$(`#phase-kicker`),v=$(`#phase-title`),ee=$(`#phase-body`),b=$(`#marks`),re=$(`.phase-copy`),x=new URLSearchParams(location.search),S=Number(x.get(`t`)),C=Number.isFinite(S)?Math.min(e.duration,Math.max(0,S)):0,w=!t&&!x.has(`t`),T=!1;m.max=String(e.duration);for(let t of e.phases){let e=document.createElement(`button`);e.type=`button`,e.textContent=t.short,e.addEventListener(`click`,()=>{C=t.t,w=!1}),b.appendChild(e)}let E=ge($(`#timeline`),{...e.timeline,totalCycles:e.totalCycles,onSeek:t=>{C=e.playback.timeAt(t),w=!1}});function D(){C>=e.duration&&(C=0),w=!w}p.addEventListener(`click`,D),m.addEventListener(`pointerdown`,()=>{T=!0}),m.addEventListener(`pointerup`,()=>{T=!1}),m.addEventListener(`input`,()=>{C=Number(m.value),w=!1}),window.addEventListener(`keydown`,t=>{if(!(t.target instanceof HTMLInputElement||t.target instanceof HTMLButtonElement)){if(t.code===`Space`)t.preventDefault(),D();else if(t.code===`ArrowLeft`||t.code===`ArrowRight`){t.preventDefault();let n=t.shiftKey?1:1/3;C=Math.min(e.duration,Math.max(0,C+(t.code===`ArrowLeft`?-n:n))),w=!1}}});function O(t,n){let r=e.phases.indexOf(t);g.textContent=`Step ${r+1} / ${e.phases.length} · ${t.short}`,v.textContent!==t.title&&(v.textContent=t.title,ee.textContent=t.body),T||(m.value=C.toFixed(2)),m.style.setProperty(`--p`,`${C/e.duration*100}%`),h.textContent=`cyc ${Math.floor(n).toString().padStart(3,`0`)} / ${e.totalCycles}`,p.textContent=C>=e.duration&&!w?`Replay`:w?`Pause`:`Play`,b.querySelectorAll(`button`).forEach((e,t)=>{e.setAttribute(`aria-current`,t===r?`true`:`false`)}),E.update(n,e.rowStates(n,t))}function k(){let t=innerWidth,n=innerHeight;r.setSize(t,n),d.setSize(t,n),f.resolution.set(t,n),i.setSize(t,n);let a=$(`.top`).getBoundingClientRect(),o=$(`.timeline`).getBoundingClientRect();_e(l,e.bounds,{left:26,right:t-26,top:a.bottom+6,bottom:o.top-10},t,n)}window.addEventListener(`resize`,k),k();function A(){let e=re.getBoundingClientRect();for(let t of i.domElement.querySelectorAll(`.callout.on`)){let n=Number(t.dataset.shift??0),r=t.getBoundingClientRect(),i=r.right+n,a=r.top<e.bottom&&r.bottom>e.top&&i>e.left?Math.round(i-e.left+12):0;a!==n&&(t.dataset.shift=String(a),t.style.translate=a?`${-a}px 0`:``,t.style.setProperty(`--lead-len`,`${Math.hypot(a,25)}px`),t.style.setProperty(`--lead-turn`,`${-Math.atan2(a,25)}rad`))}}let j=performance.now(),M=0,N=-1/0;function P(t){if(requestAnimationFrame(P),document.hidden||t-M<15.666666666666668)return;M=t;let n=Math.min(.05,(t-j)/1e3);j=t,w&&(C=Math.min(e.duration,C+n),C>=e.duration&&(w=!1));let r=Math.min(e.totalCycles,e.playback.cycleAt(C)),o=mt(e.phases,C);e.update(C,r,o),(t-N>=50||T)&&(O(o,r),N=t),u.update(),d.render(),i.render(a,l),A()}P(performance.now())}function $(e){let t=document.querySelector(e);if(!t)throw Error(`missing ${e}`);return t}export{Ye as _,ye as a,be as c,Qe as d,pt as f,it as g,Ze as h,Se as i,nt as l,$e as m,ht as n,B as o,rt as p,xe as r,ve as s,$ as t,We as u};