(() => {
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
	const footer = document.querySelector("footer");
	if (!footer || reducedMotion.matches) return;

	const inactivityDelay = 30_000;
	const horizontalSpeed = 28;
	const verticalSpeed = 22;
	let inactivityTimer;
	let animationFrame;
	let lastFrameTime = 0;
	let active = false;
	let x = 0;
	let y = 0;
	let vx = horizontalSpeed;
	let vy = verticalSpeed;
	let maxX = 0;
	let maxY = 0;

	function updateBounds() {
		const rect = footer.getBoundingClientRect();
		maxX = Math.max(0, window.innerWidth - rect.width);
		maxY = Math.max(0, window.innerHeight - rect.height);
		x = Math.min(Math.max(0, x), maxX);
		y = Math.min(Math.max(0, y), maxY);
		if (maxX === 0) vx = 0;
		else if (vx === 0) vx = horizontalSpeed;
		if (maxY === 0) vy = 0;
		else if (vy === 0) vy = verticalSpeed;
	}

	function animate(timestamp) {
		if (!active) return;
		if (lastFrameTime) {
			const elapsed = Math.min((timestamp - lastFrameTime) / 1000, 0.05);
			x += vx * elapsed;
			y += vy * elapsed;

			if (x <= 0 || x >= maxX) {
				x = Math.min(Math.max(0, x), maxX);
				if (maxX > 0) vx *= -1;
			}
			if (y <= 0 || y >= maxY) {
				y = Math.min(Math.max(0, y), maxY);
				if (maxY > 0) vy *= -1;
			}
			footer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
		}
		lastFrameTime = timestamp;
		animationFrame = window.requestAnimationFrame(animate);
	}

	function stopScreensaver() {
		if (!active) return;
		active = false;
		window.cancelAnimationFrame(animationFrame);
		footer.style.removeProperty("transform");
		document.body.classList.remove("screensaver");
		lastFrameTime = 0;
	}

	function startScreensaver() {
		if (active || document.hidden || reducedMotion.matches) return;
		const rect = footer.getBoundingClientRect();
		x = rect.left;
		y = rect.top;
		vx = horizontalSpeed;
		vy = verticalSpeed;
		footer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
		document.body.classList.add("screensaver");
		active = true;
		updateBounds();
		lastFrameTime = 0;
		animationFrame = window.requestAnimationFrame(animate);
	}

	function resetInactivityTimer() {
		window.clearTimeout(inactivityTimer);
		if (!document.hidden && !reducedMotion.matches) {
			inactivityTimer = window.setTimeout(startScreensaver, inactivityDelay);
		}
	}

	function onActivity() {
		stopScreensaver();
		resetInactivityTimer();
	}

	["pointermove", "pointerdown", "keydown", "touchstart", "wheel", "scroll"].forEach((eventName) => {
		window.addEventListener(eventName, onActivity, { passive: true });
	});

	window.addEventListener("resize", () => {
		if (active) {
			updateBounds();
			footer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
		}
	});

	document.addEventListener("visibilitychange", () => {
		window.clearTimeout(inactivityTimer);
		if (document.hidden) stopScreensaver();
		else resetInactivityTimer();
	});

	reducedMotion.addEventListener("change", (event) => {
		window.clearTimeout(inactivityTimer);
		if (event.matches) stopScreensaver();
		else resetInactivityTimer();
	});

	resetInactivityTimer();
})();
