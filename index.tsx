import * as React from 'react';
import CrazyGLWrapper, { loadGoogleFont, useHeroAnimationFrame, useHeroReady, type HeroComponentProps } from '@crazygl/core';
import metadata from './metadata.json';
import './style.css';

const W: Record<string, string> = { '100': '100', '200': '200', '300': '300', '400': '400', '500': '500', '600': '600', '700': '700', '800': '800', '900': '900' };

function TypeWriterCustomHero(props: HeroComponentProps & Record<string, any>) {
	const { rootRef, reducedMotion, phrases = '', subheading = '', typingSpeed = 80, deletingSpeed = 40, pauseDuration = 1600, loop = true, cursorChar = '|', cursorColor = '#ffffff', textColor = '#ffffff', fontSize = 72, headingFontFamily = 'JetBrains Mono', headingFontWeight = '700', transparentBackground = false, bgColor = '#0a0c14' } = props;
	const weight = W[String(headingFontWeight)] ?? '700';
	useHeroReady(props);
	React.useEffect(() => { if (!headingFontFamily || headingFontFamily === 'Inherit') return; try { loadGoogleFont(headingFontFamily, { weights: ['400', '500', '600', '700', '800', '900'] }); } catch { /* */ } }, [headingFontFamily]);
	const list = React.useMemo(() => String(phrases || '').split('\n').map((l) => l.trim()).filter(Boolean), [phrases]);
	const tRef = React.useRef<HTMLSpanElement | null>(null);
	const cRef = React.useRef<HTMLSpanElement | null>(null);
	const st = React.useRef({ idx: 0, n: 0, phase: 'typing' as 'typing' | 'pause' | 'deleting' | 'done', acc: 0, blink: 0, on: true });
	useHeroAnimationFrame(rootRef, ({ delta }) => {
		const s = st.current; s.blink += delta;
		if (s.blink >= 0.5) { s.blink = 0; s.on = !s.on; if (cRef.current) cRef.current.style.opacity = s.on ? '1' : '0'; }
		if (reducedMotion || list.length === 0 || s.phase === 'done') return;
		s.acc += delta;
		const cur = list[s.idx % list.length] ?? '';
		if (s.phase === 'typing') {
			const step = Math.max(0.01, typingSpeed / 1000);
			while (s.acc >= step && s.n < cur.length) { s.n += 1; s.acc -= step; if (tRef.current) tRef.current.textContent = cur.slice(0, s.n); }
			if (s.n >= cur.length) { s.phase = 'pause'; s.acc = 0; }
		} else if (s.phase === 'pause') { if (s.acc * 1000 >= pauseDuration) { if (!loop && s.idx === list.length - 1) s.phase = 'done'; else { s.phase = 'deleting'; s.acc = 0; } } }
		else if (s.phase === 'deleting') {
			const step = Math.max(0.005, deletingSpeed / 1000);
			while (s.acc >= step && s.n > 0) { s.n -= 1; s.acc -= step; if (tRef.current) tRef.current.textContent = cur.slice(0, s.n); }
			if (s.n <= 0) { s.idx = (s.idx + 1) % list.length; s.phase = 'typing'; s.acc = 0; }
		}
	});
	const ff = headingFontFamily && headingFontFamily !== 'Inherit' ? `"${headingFontFamily}", monospace` : 'monospace';
	return (
		<>
			<crazygl-stage style={{ background: transparentBackground ? 'transparent' : bgColor }} />
			<crazygl-content>
				<div className="crazygl-twc-content">
					<crazygl-heading class="crazygl-twc-h" role="heading" aria-level={1} style={{ fontFamily: ff, fontSize: `${Math.max(16, fontSize)}px`, fontWeight: weight, color: textColor, margin: 0, lineHeight: 1, textAlign: 'center', display: 'inline-flex', alignItems: 'baseline', justifyContent: 'center', whiteSpace: 'pre' }}>
						<span ref={tRef}></span>
						<span ref={cRef} aria-hidden="true" style={{ marginLeft: '0.06em', color: cursorColor, transition: 'opacity 0.1s' }}>{cursorChar}</span>
					</crazygl-heading>
					{String(subheading).trim() ? <crazygl-subheading class="crazygl-twc-sub">{subheading}</crazygl-subheading> : null}
				</div>
			</crazygl-content>
		</>
	);
}

export default function TypeWriterCustom(props: any) { return <CrazyGLWrapper hero={TypeWriterCustomHero} metadata={metadata as any} {...props} />; }
export { metadata };
