(function (doc, win) {
    'use strict';

    var defaults = {
        selector: '.before-after',
        beforeImage: 'before.png',
        afterImage: 'after.png',
        beforeLabel: 'Antes',
        afterLabel: 'Despues',
        beforeAlt: 'Antes',
        afterAlt: 'Despues',
        caption: '',
        initialPosition: 52,
        borderRadius: 36,
        accentColor: '#9ec8ff',
        trackColor: 'rgba(255,255,255,0.65)',
        glassColor: 'rgba(7,11,28,0.85)',
        haloColor: 'rgba(146,184,255,0.55)',
        aspectRatio: '',
        ariaLabel: 'Comparador antes y despues',
        items: null
    };

    function ready(fn) {
        if (doc.readyState === 'complete' || doc.readyState === 'interactive') {
            setTimeout(fn, 0);
        } else {
            doc.addEventListener('DOMContentLoaded', fn);
        }
    }

    function clamp(value, min, max) {
        var num = parseFloat(value);
        if (!isFinite(num)) num = 0;
        if (num < min) return min;
        if (num > max) return max;
        return num;
    }

    function pick() {
        for (var i = 0; i < arguments.length; i++) {
            var value = arguments[i];
            if (value === undefined || value === null || value === '') continue;
            return value;
        }
        return undefined;
    }

    function toNumber(value, fallback) {
        var num = parseFloat(value);
        return isFinite(num) ? num : fallback;
    }

    function formatRadius(value, fallback) {
        if (typeof value === 'string') {
            var trimmed = value.trim();
            if (!trimmed) return fallback + 'px';
            if (/[a-z%]/i.test(trimmed)) return trimmed;
            var parsed = parseFloat(trimmed);
            if (isFinite(parsed)) return parsed + 'px';
        }
        if (typeof value === 'number' && isFinite(value)) return value + 'px';
        return fallback + 'px';
    }

    function parseRatio(value, fallback) {
        var source = value !== undefined ? value : fallback;
        if (typeof source === 'number' && source > 0) {
            return (source * 100).toFixed(2) + '%';
        }
        if (typeof source === 'string') {
            var trimmed = source.trim();
            if (!trimmed) return '';
            if (trimmed.indexOf(':') > -1) {
                var parts = trimmed.split(':');
                var w = parseFloat(parts[0]);
                var h = parseFloat(parts[1]);
                if (isFinite(w) && isFinite(h) && w > 0 && h > 0) {
                    return (h / w * 100).toFixed(2) + '%';
                }
            }
            if (trimmed.endsWith('%')) return trimmed;
            var num = parseFloat(trimmed);
            if (isFinite(num) && num > 0) {
                if (num <= 1) return (num * 100).toFixed(2) + '%';
                return num + '%';
            }
        }
        return '';
    }

    function injectStyles() {
        if (doc.getElementById('before-after-widget-styles')) return;
        var css = [
            '.baw-host{width:100%;display:block;margin:32px auto;}',
            '.baw-widget{',
            '--baw-pos:50%;',
            '--baw-radius:28px;',
            '--baw-accent:#9ec8ff;',
            '--baw-track:rgba(255,255,255,0.75);',
            '--baw-glass:rgba(12,17,34,0.88);',
            '--baw-halo:rgba(136,182,255,0.45);',
            '--baw-ratio:65%;',
            'width:100%;',
            'max-width:480px;',
            'margin:0 auto;',
            'padding:0;',
            'border-radius:var(--baw-radius);',
            'background:transparent;',
            'border:none;',
            'box-shadow:none;',
            'backdrop-filter:none;',
            'color:#fff;',
            'font-family:"Inter","Roboto","Segoe UI",sans-serif;',
            '}',
            '.baw-frame{',
            'position:relative;',
            'border-radius:var(--baw-radius);',
            'background:var(--baw-glass);',
            'overflow:hidden;',
            'border:1px solid rgba(255,255,255,0.18);',
            'box-shadow:inset 0 0 0 1px rgba(255,255,255,0.05);',
            '}',
            '.baw-frame::before{',
            'content:"";',
            'display:block;',
            'padding-top:var(--baw-ratio);',
            '}',
            '.baw-stage{',
            'position:absolute;',
            'inset:0;',
            'overflow:hidden;',
            'border-radius:inherit;',
            'cursor:ew-resize;',
            'touch-action:none;',
            'z-index:1;',
            '}',
            '.baw-stage::after{',
            'content:"";',
            'position:absolute;',
            'inset:0;',
            'background:linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02));',
            'pointer-events:none;',
            '}',
            '.baw-image{',
            'position:absolute;',
            'inset:0;',
            'overflow:hidden;',
            'will-change:clip-path;',
            '}',
            '.baw-image img{',
            'width:100%;',
            'height:100%;',
            'object-fit:cover;',
            'display:block;',
            'pointer-events:none;',
            '}',
            '.baw-image--before{',
            'clip-path:inset(0 calc(100% - var(--baw-pos)) 0 0);',
            'z-index:2;',
            'box-shadow:none;',
            '}',
            '.baw-image--after{',
            'clip-path:inset(0 0 0 var(--baw-pos));',
            'z-index:1;',
            '}',
            '.baw-divider{',
            'position:absolute;',
            'top:0;',
            'bottom:0;',
            'left:var(--baw-pos);',
            'transform:translateX(-50%);',
            'width:2px;',
            'background:var(--baw-track);',
            'box-shadow:0 0 25px var(--baw-halo);',
            'pointer-events:none;',
            'z-index:2;',
            '}',
            '.baw-handle{',
            'position:absolute;',
            'top:50%;',
            'left:var(--baw-pos);',
            'transform:translate(-50%,-50%);',
            'width:clamp(54px,11vw,72px);',
            'height:clamp(54px,11vw,72px);',
            'border-radius:22px;',
            'border:1px solid rgba(255,255,255,0.35);',
            'background:linear-gradient(140deg, rgba(255,255,255,0.95), rgba(147,186,255,0.78));',
            'box-shadow:0 22px 38px rgba(3,8,20,0.5), inset 0 0 0 1px rgba(255,255,255,0.65);',
            'display:flex;',
            'align-items:center;',
            'justify-content:center;',
            'cursor:grab;',
            'touch-action:none;',
            'transition:box-shadow .25s ease, transform .2s ease;',
            'z-index:3;',
            '}',
            '.baw-handle:active{cursor:grabbing;}',
            '.baw-handle:focus-visible{outline:3px solid rgba(146,191,255,0.85);outline-offset:4px;}',
            '.baw-handle-dot{',
            'width:18px;',
            'height:18px;',
            'border-radius:50%;',
            'background:var(--baw-accent);',
            'box-shadow:0 0 22px var(--baw-halo), inset 0 0 0 2px rgba(255,255,255,0.55);',
            '}',
            '.baw-handle::before,.baw-handle::after{',
            'content:"";',
            'position:absolute;',
            'top:50%;',
            'transform:translateY(-50%);',
            'border-top:6px solid transparent;',
            'border-bottom:6px solid transparent;',
            '}',
            '.baw-handle::before{',
            'border-right:9px solid rgba(4,8,20,0.82);',
            'left:15px;',
            '}',
            '.baw-handle::after{',
            'border-left:9px solid rgba(4,8,20,0.82);',
            'right:15px;',
            '}',
            '.baw-chip{',
            'position:absolute;',
            'top:clamp(12px,2.5vw,22px);',
            'padding:6px 15px;',
            'border-radius:999px;',
            'background:rgba(4,9,26,0.64);',
            'backdrop-filter:blur(14px);',
            'border:1px solid rgba(255,255,255,0.2);',
            'letter-spacing:.12em;',
            'font-size:12px;',
            'text-transform:uppercase;',
            'pointer-events:none;',
            'z-index:4;',
            '}',
            '.baw-chip--before{left:clamp(12px,3vw,30px);}',
            '.baw-chip--after{right:clamp(12px,3vw,30px);}',
            '.baw-caption{',
            'text-align:center;',
            'margin-top:clamp(14px,3vw,24px);',
            'font-size:17px;',
            'color:rgba(255,255,255,0.82);',
            'line-height:1.45;',
            '}',
            '.baw-dragging .baw-handle{transform:translate(-50%,-50%) scale(1.02);}',
            '@media(max-width:576px){',
            '.baw-widget{padding:16px;}',
            '.baw-chip{font-size:11px;padding:5px 11px;}',
            '.baw-caption{font-size:15px;}',
            '}',
        ].join('');
        var el = doc.createElement('style');
        el.id = 'before-after-widget-styles';
        el.type = 'text/css';
        el.appendChild(doc.createTextNode(css));
        doc.head.appendChild(el);
    }

    function buildQueue(config, selector) {
        var baseNodes = Array.prototype.slice.call(doc.querySelectorAll(selector));
        var queue = [];

        if (baseNodes.length) {
            baseNodes.forEach(function (node, index) {
                var item = Array.isArray(config.items) ? (config.items[index] || {}) : {};
                queue.push({ node: node, item: item });
            });
            return queue;
        }

        if (Array.isArray(config.items)) {
            config.items.forEach(function (item) {
                if (!item) return;
                var targetSelector = item.selector || item.target;
                if (!targetSelector) return;
                var nodes = Array.prototype.slice.call(doc.querySelectorAll(targetSelector));
                nodes.forEach(function (node) {
                    queue.push({ node: node, item: item });
                });
            });
        }

        return queue;
    }

    function createSlider(host, options) {
        host.classList.add('baw-host');
        host.innerHTML = '';

        var widget = doc.createElement('div');
        widget.className = 'baw-widget';
        widget.style.setProperty('--baw-pos', options.position + '%');
        widget.style.setProperty('--baw-radius', options.borderRadius);
        if (options.accentColor) widget.style.setProperty('--baw-accent', options.accentColor);
        if (options.trackColor) widget.style.setProperty('--baw-track', options.trackColor);
        if (options.glassColor) widget.style.setProperty('--baw-glass', options.glassColor);
        if (options.haloColor) widget.style.setProperty('--baw-halo', options.haloColor);
        var ratioLocked = !!options.aspectRatio;
        if (ratioLocked) widget.style.setProperty('--baw-ratio', options.aspectRatio);

        var frame = doc.createElement('div');
        frame.className = 'baw-frame';
        frame.setAttribute('role', 'group');
        frame.setAttribute('aria-label', options.ariaLabel || defaults.ariaLabel);

        var stage = doc.createElement('div');
        stage.className = 'baw-stage';

        var afterLayer = doc.createElement('div');
        afterLayer.className = 'baw-image baw-image--after';
        var afterImg = doc.createElement('img');
        afterImg.src = options.afterImage;
        afterImg.alt = options.afterAlt || options.afterLabel || '';
        afterLayer.appendChild(afterImg);

        var beforeLayer = doc.createElement('div');
        beforeLayer.className = 'baw-image baw-image--before';
        var beforeImg = doc.createElement('img');
        beforeImg.src = options.beforeImage;
        beforeImg.alt = options.beforeAlt || options.beforeLabel || '';
        beforeLayer.appendChild(beforeImg);

        function applyNaturalRatio(img) {
            if (ratioLocked) return;
            var width = img.naturalWidth || 0;
            var height = img.naturalHeight || 0;
            if (!width || !height) return;
            var computed = (height / width * 100).toFixed(2) + '%';
            widget.style.setProperty('--baw-ratio', computed);
        }

        beforeImg.addEventListener('load', function () {
            applyNaturalRatio(beforeImg);
        });
        afterImg.addEventListener('load', function () {
            applyNaturalRatio(afterImg);
        });
        if (beforeImg.complete) applyNaturalRatio(beforeImg);
        if (afterImg.complete) applyNaturalRatio(afterImg);

        stage.appendChild(afterLayer);
        stage.appendChild(beforeLayer);

        var divider = doc.createElement('span');
        divider.className = 'baw-divider';

        var handle = doc.createElement('button');
        handle.type = 'button';
        handle.className = 'baw-handle';
        handle.setAttribute('role', 'slider');
        handle.setAttribute('aria-valuemin', '0');
        handle.setAttribute('aria-valuemax', '100');
        handle.setAttribute('aria-label', options.ariaLabel || defaults.ariaLabel);
        var dot = doc.createElement('span');
        dot.className = 'baw-handle-dot';
        handle.appendChild(dot);

        frame.appendChild(stage);
        frame.appendChild(divider);
        frame.appendChild(handle);

        var beforeChip;
        if (options.beforeLabel) {
            beforeChip = doc.createElement('span');
            beforeChip.className = 'baw-chip baw-chip--before';
            beforeChip.textContent = options.beforeLabel;
            frame.appendChild(beforeChip);
        }

        var afterChip;
        if (options.afterLabel) {
            afterChip = doc.createElement('span');
            afterChip.className = 'baw-chip baw-chip--after';
            afterChip.textContent = options.afterLabel;
            frame.appendChild(afterChip);
        }

        widget.appendChild(frame);

        if (options.caption) {
            var caption = doc.createElement('p');
            caption.className = 'baw-caption';
            caption.textContent = options.caption;
            widget.appendChild(caption);
        }

        host.appendChild(widget);

        var current = clamp(options.position, 1, 99);

        function updateValueText() {
            var beforePercent = Math.round(current);
            var afterPercent = Math.max(0, 100 - beforePercent);
            var textParts = [];
            if (options.beforeLabel) textParts.push(options.beforeLabel + ' ' + beforePercent + '%');
            if (options.afterLabel) textParts.push(options.afterLabel + ' ' + afterPercent + '%');
            if (!textParts.length) textParts.push(beforePercent + '%');
            handle.setAttribute('aria-valuenow', beforePercent);
            handle.setAttribute('aria-valuetext', textParts.join(' | '));
        }

        function setPosition(value) {
            current = clamp(value, 1, 99);
            widget.style.setProperty('--baw-pos', current + '%');
            updateValueText();
        }

        function updateFromPointer(evt) {
            var rect = frame.getBoundingClientRect();
            if (!rect.width) return;
            var percent = ((evt.clientX - rect.left) / rect.width) * 100;
            setPosition(percent);
        }

        var dragging = false;

        function moveDrag(evt) {
            if (!dragging) return;
            updateFromPointer(evt);
        }

        function stopDrag() {
            if (!dragging) return;
            dragging = false;
            frame.classList.remove('baw-dragging');
            doc.removeEventListener('pointermove', moveDrag);
            doc.removeEventListener('pointerup', stopDrag);
            doc.removeEventListener('pointercancel', stopDrag);
        }

        function startDrag(evt) {
            evt.preventDefault();
            dragging = true;
            frame.classList.add('baw-dragging');
            updateFromPointer(evt);
            doc.addEventListener('pointermove', moveDrag);
            doc.addEventListener('pointerup', stopDrag);
            doc.addEventListener('pointercancel', stopDrag);
        }

        stage.addEventListener('pointerdown', startDrag);
        handle.addEventListener('pointerdown', startDrag);

        handle.addEventListener('keydown', function (evt) {
            var step = evt.shiftKey ? 10 : 3;
            switch (evt.key) {
                case 'ArrowLeft':
                case 'ArrowDown':
                    evt.preventDefault();
                    setPosition(current - step);
                    break;
                case 'ArrowRight':
                case 'ArrowUp':
                    evt.preventDefault();
                    setPosition(current + step);
                    break;
                case 'Home':
                    evt.preventDefault();
                    setPosition(0);
                    break;
                case 'End':
                    evt.preventDefault();
                    setPosition(100);
                    break;
                default:
                    break;
            }
        });

        setPosition(current);
    }

    ready(function () {
        injectStyles();

        var userCfg = win.BeforeAfterWidgetConfig || {};
        var config = {};
        for (var key in defaults) {
            if (Object.prototype.hasOwnProperty.call(defaults, key)) {
                config[key] = userCfg[key] !== undefined ? userCfg[key] : defaults[key];
            }
        }

        var selector = typeof config.selector === 'string' ? config.selector : defaults.selector;
        var queue = buildQueue(config, selector);
        if (!queue.length) return;

        queue.forEach(function (entry) {
            var node = entry.node;
            var item = entry.item || {};
            var dataset = node.dataset || {};

            var sliderOptions = {
                beforeImage: pick(dataset.before, item.beforeImage, config.beforeImage),
                afterImage: pick(dataset.after, item.afterImage, config.afterImage),
                beforeLabel: pick(dataset.beforeLabel, item.beforeLabel, config.beforeLabel),
                afterLabel: pick(dataset.afterLabel, item.afterLabel, config.afterLabel),
                beforeAlt: pick(dataset.beforeAlt, item.beforeAlt, config.beforeAlt),
                afterAlt: pick(dataset.afterAlt, item.afterAlt, config.afterAlt),
                caption: pick(dataset.caption, item.caption, config.caption),
                accentColor: pick(dataset.accent, item.accentColor, config.accentColor),
                trackColor: pick(dataset.track, item.trackColor, config.trackColor),
                glassColor: pick(dataset.glass, item.glassColor, config.glassColor),
                haloColor: pick(dataset.halo, item.haloColor, config.haloColor),
                ariaLabel: pick(dataset.ariaLabel, item.ariaLabel, config.ariaLabel)
            };

            var ratioInput = pick(dataset.aspectRatio, item.aspectRatio, config.aspectRatio);
            sliderOptions.aspectRatio = parseRatio(ratioInput, defaults.aspectRatio);

            var radiusInput = pick(dataset.radius, item.borderRadius, config.borderRadius);
            sliderOptions.borderRadius = formatRadius(radiusInput, defaults.borderRadius);

            var positionInput = pick(dataset.position, item.initialPosition, item.position, config.initialPosition);
            sliderOptions.position = clamp(toNumber(positionInput, defaults.initialPosition), 1, 99);

            if (!sliderOptions.beforeImage || !sliderOptions.afterImage) return;

            createSlider(node, sliderOptions);
        });
    });
})(document, window);

