/* 매쓰프로(MathPro) 강남송파지사 — script.js */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------- 1. Header: scrolled state ---------- */
  var header = document.getElementById("siteHeader");
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("primaryNav");

  var floatCta = document.getElementById("floatCta");
  var heroEl = document.querySelector(".hero");

  function updateFloatCta() {
    if (!floatCta) return;
    // 히어로를 절반 이상 지나가면 우측 하단에 나타난다 (데스크톱 전용, CSS로 숨김)
    var threshold = heroEl ? Math.max(320, heroEl.offsetHeight * 0.55) : 420;
    floatCta.classList.toggle("is-visible", window.scrollY > threshold);
  }

  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
    updateFloatCta();
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", updateFloatCta);

  /* ---------- 2. Mobile nav ---------- */
  function setNav(open) {
    if (!header || !navToggle) return;
    header.classList.toggle("nav-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  }
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      setNav(!header.classList.contains("nav-open"));
    });
    nav.addEventListener("click", function (e) {
      var link = e.target.closest ? e.target.closest("a") : null;
      if (link) setNav(false);
    });
    document.addEventListener("click", function (e) {
      if (!header.classList.contains("nav-open")) return;
      if (!header.contains(e.target)) setNav(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) setNav(false);
    });
  }

  /* ---------- 3. Reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (revealEls.length) {
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- 4. 12월 LIVE 설명회 일정 상태 (KST 기준) ---------- */
  var semItems = Array.prototype.slice.call(document.querySelectorAll(".sem-item[data-date]"));
  var semNext = document.getElementById("semNext");
  if (semItems.length) {
    var nowK = new Date(Date.now() + 9 * 3600 * 1000);
    var todayUTC = Date.UTC(nowK.getUTCFullYear(), nowK.getUTCMonth(), nowK.getUTCDate());
    var nextItem = null;

    semItems.forEach(function (item) {
      var parts = (item.getAttribute("data-date") || "").split("-").map(Number);
      if (parts.length !== 3 || parts.some(isNaN)) return;
      var targetUTC = Date.UTC(parts[0], parts[1] - 1, parts[2]);
      var status = item.querySelector(".sem-status");
      var diff = Math.round((targetUTC - todayUTC) / 86400000);
      if (!status) return;
      if (diff < 0) {
        item.classList.add("is-past");
        status.textContent = "종료";
      } else if (diff === 0) {
        item.classList.add("is-today");
        status.textContent = "오늘 11시";
        if (!nextItem) nextItem = { item: item, diff: diff };
      } else {
        status.textContent = "신청가능";
        if (!nextItem) nextItem = { item: item, diff: diff };
      }
    });

    if (semNext) {
      if (nextItem) {
        semNext.textContent = nextItem.diff === 0 ? "오늘 11시" : "다음 설명회 D-" + nextItem.diff;
        semNext.hidden = false;
      } else {
        semNext.textContent = "12월 일정 마감";
        semNext.hidden = false;
      }
    }
  }

  /* ---------- 5. FAQ accordion ---------- */
  var faqButtons = Array.prototype.slice.call(document.querySelectorAll(".faq-q"));
  faqButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var expanded = btn.getAttribute("aria-expanded") === "true";
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      var item = btn.closest(".faq-item");
      btn.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) panel.hidden = expanded;
      if (item) item.classList.toggle("is-open", !expanded);
    });
  });
  // 초기 상태 동기화
  faqButtons.forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    var item = btn.closest(".faq-item");
    var open = btn.getAttribute("aria-expanded") === "true";
    if (panel) panel.hidden = !open;
    if (item) item.classList.toggle("is-open", open);
  });

  /* ---------- 6. Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    var y = new Date().getFullYear();
    if (y >= 2026) yearEl.textContent = String(y);
  }

  /* ---------- 7. 문자 상담신청 (sms:) ---------- */
  var SMS_NUMBER = "01063252769";
  var SMS_BODY = [
    "매쓰프로 강남송파지사 바로신청건",
    "존함:",
    "휴대폰번호:010",
    "학원명:",
    "학원주소:"
  ].join("\n");
  var SMS_COPY_LABEL = "신청 양식 1클릭 복사";

  var smsLinks = Array.prototype.slice.call(document.querySelectorAll("[data-sms-apply]"));
  if (smsLinks.length) {
    var smsIsIOS = (function () {
      var ua = navigator.userAgent || "";
      return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && (navigator.maxTouchPoints || 0) > 1);
    })();
    // Android: sms:번호?body=... / iOS: sms:번호&body=...
    var smsHref = "sms:" + SMS_NUMBER + (smsIsIOS ? "&" : "?") + "body=" + encodeURIComponent(SMS_BODY);

    smsLinks.forEach(function (a) {
      a.setAttribute("href", smsHref);
    });

    var smsModal = document.getElementById("smsModal");
    var smsCopyBtn = document.getElementById("smsCopyBtn");
    var smsCopyLabel = document.getElementById("smsCopyLabel");
    var smsStatus = document.getElementById("smsStatus");
    var smsTemplate = document.getElementById("smsTemplate");
    var smsAppLink = document.getElementById("smsAppLink");
    var smsLastFocus = null;

    if (smsAppLink) smsAppLink.setAttribute("href", smsHref);

    function smsIsDesktop() {
      // 마우스·트랙패드가 있는 PC에서만 보조 모달을 띄운다. 터치 기기는 문자 앱 바로 실행.
      var fine = !!(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
      var touch = (navigator.maxTouchPoints || 0) > 0;
      return fine && !touch;
    }

    function smsFocusables() {
      if (!smsModal) return [];
      return Array.prototype.slice.call(
        smsModal.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')
      ).filter(function (el) {
        return !el.disabled && el.offsetParent !== null;
      });
    }

    function openSmsModal(trigger) {
      if (!smsModal) return;
      smsLastFocus = trigger || document.activeElement;
      if (smsCopyLabel) smsCopyLabel.textContent = SMS_COPY_LABEL;
      if (smsCopyBtn) smsCopyBtn.classList.remove("is-copied", "sms-copied");
      if (smsStatus) {
        smsStatus.textContent = "";
        smsStatus.classList.remove("is-ok", "is-error");
      }
      smsModal.hidden = false;
      document.documentElement.classList.add("modal-open");
      if (smsCopyBtn) smsCopyBtn.focus();
      else {
        var closeBtn = smsModal.querySelector(".modal-close");
        if (closeBtn) closeBtn.focus();
      }
    }

    function closeSmsModal() {
      if (!smsModal || smsModal.hidden) return;
      smsModal.hidden = true;
      document.documentElement.classList.remove("modal-open");
      if (smsLastFocus && typeof smsLastFocus.focus === "function") smsLastFocus.focus();
    }

    function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
      }
      return new Promise(function (resolve, reject) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "0";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error("copy-failed"));
      });
    }

    function setSmsStatus(message, kind) {
      if (!smsStatus) return;
      smsStatus.textContent = message;
      smsStatus.classList.remove("is-ok", "is-error");
      if (kind) smsStatus.classList.add(kind);
    }

    smsLinks.forEach(function (a) {
      a.addEventListener("click", function (e) {
        // 모바일·태블릿: 기본 동작(sms:)을 그대로 둔다 → 클릭 즉시 문자 앱, 중간 팝업 없음.
        if (!smsIsDesktop() || !smsModal) return;
        e.preventDefault();
        openSmsModal(a);
      });
    });

    if (smsModal) {
      smsModal.querySelectorAll("[data-sms-close]").forEach(function (el) {
        el.addEventListener("click", closeSmsModal);
      });
      document.addEventListener("keydown", function (e) {
        if (smsModal.hidden) return;
        if (e.key === "Escape") {
          e.preventDefault();
          closeSmsModal();
        } else if (e.key === "Tab") {
          var focusable = smsFocusables();
          if (!focusable.length) return;
          var first = focusable[0];
          var last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      });
      if (smsCopyBtn) {
        smsCopyBtn.addEventListener("click", function () {
          copyText(SMS_BODY).then(function () {
            if (smsCopyLabel) smsCopyLabel.textContent = "복사 완료! 문자에 붙여넣으세요";
            smsCopyBtn.classList.add("is-copied", "sms-copied");
            setSmsStatus("신청 양식이 복사됐어요. 010-6325-2769 문자에 붙여넣어 보내주세요.", "is-ok");
          }).catch(function () {
            if (smsTemplate && window.getSelection) {
              var range = document.createRange();
              range.selectNodeContents(smsTemplate);
              var sel = window.getSelection();
              sel.removeAllRanges();
              sel.addRange(range);
            }
            setSmsStatus("자동 복사가 어려워요. 양식을 선택해 두었으니 Ctrl+C로 복사해 주세요.", "is-error");
          });
        });
      }
    }
  }

  /* ---------- 8. MathPro 브랜드 CM송 플레이어 ---------- */
  var cmPlayer = document.getElementById("cmPlayer");
  var cmAudio = document.getElementById("cmAudio");
  if (cmPlayer && cmAudio) {
    var cmPlayBtn = document.getElementById("cmPlayBtn");
    var cmSeek = document.getElementById("cmSeek");
    var cmCurrent = document.getElementById("cmCurrent");
    var cmDuration = document.getElementById("cmDuration");
    var cmMuteBtn = document.getElementById("cmMuteBtn");
    var cmLyricsBtn = document.getElementById("cmLyricsBtn");
    var cmLyricsLabel = document.getElementById("cmLyricsLabel");
    var cmLyrics = document.getElementById("cmLyrics");
    var cmHint = document.getElementById("cmHint");
    var cmHasAutoStarted = false;
    var cmSeeking = false;

    function cmFmt(sec, round) {
      if (!isFinite(sec) || sec < 0) sec = 0;
      var s = round ? Math.round(sec) : Math.floor(sec);
      var m = Math.floor(s / 60);
      s = s % 60;
      return m + ":" + (s < 10 ? "0" : "") + s;
    }

    function cmHideHint() {
      if (cmHint && !cmHint.hidden) cmHint.hidden = true;
    }

    function cmSyncPlayState() {
      var playing = !cmAudio.paused && !cmAudio.ended;
      cmPlayer.classList.toggle("is-playing", playing);
      if (cmPlayBtn) {
        cmPlayBtn.setAttribute("aria-pressed", playing ? "true" : "false");
        cmPlayBtn.setAttribute("aria-label", playing ? "MathPro 브랜드 공식 CM송 일시정지" : "MathPro 브랜드 공식 CM송 재생");
      }
    }

    function cmSyncProgress() {
      var d = cmAudio.duration;
      var cur = cmAudio.currentTime || 0;
      if (cmCurrent) cmCurrent.textContent = cmFmt(cur, false);
      if (!cmSeek || !isFinite(d) || d <= 0) return;
      if (!cmSeeking) cmSeek.value = String(cur);
      var shown = cmSeeking ? (parseFloat(cmSeek.value) || 0) : cur;
      var pct = Math.max(0, Math.min(100, (shown / d) * 100));
      cmSeek.style.setProperty("--cm-progress", pct.toFixed(2) + "%");
      cmSeek.setAttribute("aria-valuetext", cmFmt(shown, false) + " / " + cmFmt(d, true));
    }

    function cmSyncDuration() {
      var d = cmAudio.duration;
      if (!isFinite(d) || d <= 0) return;
      if (cmSeek) {
        cmSeek.max = String(d);
        cmSeek.step = "0.01";
      }
      if (cmDuration) cmDuration.textContent = cmFmt(d, true);
      cmSyncProgress();
    }

    function cmPlay() {
      if (cmAudio.ended) cmAudio.currentTime = 0;
      var p = null;
      try { p = cmAudio.play(); } catch (err) { p = null; }
      if (p && typeof p.catch === "function") p.catch(function () {});
    }

    function cmToggle() {
      if (cmAudio.paused || cmAudio.ended) cmPlay();
      else cmAudio.pause();
    }

    if (cmPlayBtn) {
      cmPlayBtn.addEventListener("click", function () {
        cmHasAutoStarted = true;
        cmHideHint();
        cmToggle();
      });
    }

    cmAudio.addEventListener("loadedmetadata", cmSyncDuration);
    cmAudio.addEventListener("durationchange", cmSyncDuration);
    cmAudio.addEventListener("timeupdate", cmSyncProgress);
    cmAudio.addEventListener("seeked", cmSyncProgress);
    cmAudio.addEventListener("play", function () {
      cmHasAutoStarted = true;
      cmHideHint();
      cmSyncPlayState();
    });
    cmAudio.addEventListener("playing", cmSyncPlayState);
    cmAudio.addEventListener("pause", cmSyncPlayState);
    cmAudio.addEventListener("ended", function () {
      cmAudio.currentTime = 0;
      cmSyncPlayState();
      cmSyncProgress();
    });
    cmAudio.addEventListener("error", cmSyncPlayState);

    if (cmSeek) {
      cmSeek.addEventListener("input", function () {
        var v = parseFloat(cmSeek.value);
        if (!isFinite(v)) return;
        cmSeeking = true;
        var d = cmAudio.duration;
        if (isFinite(d) && d > 0 && cmAudio.readyState >= 1) {
          try { cmAudio.currentTime = v; } catch (err) { /* 무시 */ }
          var pct = Math.max(0, Math.min(100, (v / d) * 100));
          cmSeek.style.setProperty("--cm-progress", pct.toFixed(2) + "%");
        }
        if (cmCurrent) cmCurrent.textContent = cmFmt(v, false);
        cmSeek.setAttribute("aria-valuetext", cmFmt(v, false));
      });
      var cmSeekEnd = function () {
        cmSeeking = false;
        cmSyncProgress();
      };
      cmSeek.addEventListener("change", cmSeekEnd);
      cmSeek.addEventListener("pointerup", cmSeekEnd);
      cmSeek.addEventListener("touchend", cmSeekEnd);
      cmSeek.addEventListener("keyup", cmSeekEnd);
    }

    function cmSyncMute() {
      if (!cmMuteBtn) return;
      var muted = !!cmAudio.muted;
      cmMuteBtn.classList.toggle("is-muted", muted);
      cmMuteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
      cmMuteBtn.setAttribute("aria-label", muted ? "음소거 해제" : "음소거");
      cmMuteBtn.setAttribute("title", muted ? "음소거 해제" : "음소거");
    }
    if (cmMuteBtn) {
      cmMuteBtn.addEventListener("click", function () {
        cmAudio.muted = !cmAudio.muted;
        cmSyncMute();
      });
    }
    cmAudio.addEventListener("volumechange", cmSyncMute);
    cmSyncMute();

    if (cmLyricsBtn && cmLyrics) {
      cmLyricsBtn.addEventListener("click", function () {
        var next = cmLyricsBtn.getAttribute("aria-expanded") !== "true";
        cmLyricsBtn.setAttribute("aria-expanded", next ? "true" : "false");
        cmLyrics.hidden = !next;
        if (cmLyricsLabel) cmLyricsLabel.textContent = next ? "가사 접기" : "가사 보기";
      });
      cmLyrics.hidden = true;
      cmLyricsBtn.setAttribute("aria-expanded", "false");
    }

    /* 첫 터치 자동 시작 — 화면의 첫 포인터·클릭·키 입력에서 단 1회만 시도 */
    function cmAutoStart(e) {
      if (cmHasAutoStarted) return;
      var target = e.target;
      if (target && typeof target.closest === "function") {
        // 하트 응원 버튼은 파티클만 터뜨리고 CM송은 재생하지 않는다 (다음 클릭에서 첫 재생)
        if (target.closest("#cheer")) return;
        var inPlayer = target.closest("#cmPlayer");
        if (inPlayer) {
          // 재생 버튼은 버튼 자체가 재생/일시정지를 토글 → 여기서 소비해 이후 강제 재생 방지
          if (target.closest("#cmPlayBtn")) {
            cmHasAutoStarted = true;
            cmHideHint();
          }
          // 그 밖의 플레이어 컨트롤(진행 바·음소거·가사)은 각자 동작만 수행
          return;
        }
        // 문자·전화 링크는 외부 앱으로 바로 이동하므로 자동 재생을 겹치지 않게 한다
        if (target.closest('a[href^="sms:"], a[href^="tel:"]')) {
          cmHasAutoStarted = true;
          cmHideHint();
          return;
        }
        // 🎄 연말특가 영상 영역은 영상만 다룬다 — 영상 조작 시 CM송 자동 재생을 보류한다
        if (target.closest("#yearend")) {
          if (target.closest(".yv-video")) {
            cmHasAutoStarted = true;
            cmHideHint();
          }
          return;
        }
      }
      cmHasAutoStarted = true;
      cmHideHint();
      if (!cmAudio.paused) return;
      var p = null;
      try { p = cmAudio.play(); } catch (err) { p = null; }
      if (p && typeof p.catch === "function") {
        p.catch(function (err) {
          // 첫 이벤트를 사용자 제스처로 인정하지 않은 브라우저에서는 다음 이벤트(click 등)에서 한 번 더 시도
          if (err && err.name === "NotAllowedError" && cmAudio.paused) cmHasAutoStarted = false;
        });
      }
    }
    document.addEventListener("pointerdown", cmAutoStart, true);
    document.addEventListener("click", cmAutoStart, true);
    document.addEventListener("keydown", cmAutoStart, true);

    // 초기 표시 동기화
    cmSyncPlayState();
    cmSyncDuration();
  }

  /* ---------- 8-B. 🎄 연말특가 영상 ↔ CM송 오디오 상호 배타 ---------- */
  var yvVideos = Array.prototype.slice.call(document.querySelectorAll(".yv-video"));
  if (yvVideos.length) {
    yvVideos.forEach(function (v) {
      v.addEventListener("play", function () {
        // 영상을 택한 방문자에게 CM송이 뒤늦게 덮치지 않도록 자동 재생은 더 시도하지 않는다
        cmHasAutoStarted = true;
        // CM송이 재생 중이면 일시정지 (한 번에 하나의 소리만)
        if (cmAudio && !cmAudio.paused) cmAudio.pause();
        // 다른 연말특가 영상이 재생 중이면 일시정지
        yvVideos.forEach(function (other) {
          if (other !== v && !other.paused) other.pause();
        });
      });
    });
    if (cmAudio) {
      // 반대로 CM송을 재생하면 연말특가 영상은 일시정지
      cmAudio.addEventListener("play", function () {
        yvVideos.forEach(function (v) { if (!v.paused) v.pause(); });
      });
    }
  }

  /* ---------- 9. 🎄 연말·성탄 시즌 스킨 (12/01 ~ 12/31 KST 자동) ---------- */
  // 기간 밖이면 season-off 클래스로 장식(배너·오로라)을 숨기고 눈은 띄우지 않는다.
  var SEASON_START = Date.UTC(2026, 10, 30, 15, 0, 0);  // 2026-12-01 00:00 KST
  var SEASON_END = Date.UTC(2026, 11, 31, 15, 0, 0);    // 2027-01-01 00:00 KST
  var seasonOn = Date.now() >= SEASON_START && Date.now() < SEASON_END;
  if (!seasonOn) document.documentElement.classList.add("season-off");

  (function initXmasSnow() {
    if (!seasonOn) return;
    var reduceMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    if (reduceMq && reduceMq.matches) return;
    var testCanvas = document.createElement("canvas");
    if (!testCanvas.getContext) return;

    var canvas = document.createElement("canvas");
    canvas.id = "xmasSnow";
    canvas.className = "xmas-snow seasonal-deco";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    if (!ctx) { document.body.removeChild(canvas); return; }

    var W = 0, H = 0, DPR = 1;
    var flakes = [], sparks = [], gifts = [];
    var rafId = 0, lastT = 0, running = false, resizeTimer = 0;

    function rand(a, b) { return a + Math.random() * (b - a); }

    function roundRect(c, x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    }

    function makeFlake() {
      var near = Math.random() >= 0.55;
      var r = near ? rand(1.5, 2.7) : rand(0.9, 1.7);
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: r,
        vy: (near ? rand(22, 40) : rand(12, 24)) * (0.85 + r * 0.12),
        sway: rand(8, 26) * (near ? 1.15 : 0.8),
        sw: rand(0.5, 1.25),
        ph: rand(0, Math.PI * 2),
        a: near ? rand(0.6, 0.9) : rand(0.4, 0.68),
        tint: Math.random() < 0.32,
        tw: rand(0.8, 2.2)
      };
    }

    function makeSpark() {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: rand(1.3, 2.4),
        vy: rand(8, 18),
        sway: rand(6, 18),
        sw: rand(0.4, 0.9),
        ph: rand(0, Math.PI * 2),
        tw: rand(1.3, 2.8),
        a: rand(0.45, 0.8)
      };
    }

    function makeGift() {
      return {
        x: Math.random() * W,
        y: rand(-H * 0.1, H * 0.92),
        s: W < 560 ? rand(13, 17) : rand(16, 24),
        vy: rand(9, 15),
        sway: rand(14, 30),
        sw: rand(0.35, 0.75),
        ph: rand(0, Math.PI * 2),
        rotPh: rand(0, Math.PI * 2),
        rot: rand(-0.3, 0.3),
        a: rand(0.42, 0.6)
      };
    }

    function sizeCanvas() {
      W = window.innerWidth;
      H = window.innerHeight;
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function seedParticles() {
      var area = W * H;
      var nFlake = Math.max(26, Math.min(72, Math.round(area / 22000)));
      var nSpark = W < 560 ? 4 : 7;
      var nGift = W < 560 ? 1 : 2;
      var i;
      flakes = []; sparks = []; gifts = [];
      for (i = 0; i < nFlake; i++) flakes.push(makeFlake());
      for (i = 0; i < nSpark; i++) sparks.push(makeSpark());
      for (i = 0; i < nGift; i++) gifts.push(makeGift());
    }

    function drawGift(g, t) {
      var x = g.x + Math.sin(t * g.sw + g.ph) * g.sway;
      var rot = g.rot + Math.sin(t * g.sw * 0.6 + g.rotPh) * 0.22;
      var s = g.s;
      ctx.save();
      ctx.translate(x, g.y);
      ctx.rotate(rot);
      ctx.globalAlpha = g.a;
      // 선물 상자
      ctx.fillStyle = "#DC3B4A";
      roundRect(ctx, -s * 0.5, -s * 0.16, s, s * 0.8, s * 0.12);
      ctx.fill();
      // 뚜껑
      ctx.fillStyle = "#F0525C";
      roundRect(ctx, -s * 0.58, -s * 0.34, s * 1.16, s * 0.28, s * 0.1);
      ctx.fill();
      // 골드 리본
      ctx.fillStyle = "#FBBF24";
      ctx.fillRect(-s * 0.09, -s * 0.34, s * 0.18, s * 0.98);
      ctx.fillRect(-s * 0.58, -s * 0.24, s * 1.16, s * 0.1);
      // 리본 매듭
      ctx.strokeStyle = "#FBBF24";
      ctx.lineWidth = Math.max(1.3, s * 0.11);
      ctx.beginPath();
      ctx.ellipse(-s * 0.19, -s * 0.43, s * 0.18, s * 0.11, -0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(s * 0.19, -s * 0.43, s * 0.18, s * 0.11, 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    function frame(now) {
      if (!running) return;
      if (!lastT) lastT = now;
      var dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      var t = now / 1000;
      ctx.clearRect(0, 0, W, H);

      var i;
      // 눈송이 (white core + faint blue halo — 흰 배경 구간에서도 은은하게 보임)
      for (i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy * dt;
        if (f.y > H + 8) { f.y = -8; f.x = Math.random() * W; }
        var fx = f.x + Math.sin(t * f.sw + f.ph) * f.sway;
        var twk = 0.78 + 0.22 * Math.sin(t * f.tw + f.ph);
        var fa = f.a * twk;
        ctx.fillStyle = "rgba(96,165,250," + (fa * 0.22).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(fx, f.y, f.r * 2.3, 0, 6.2832); ctx.fill();
        ctx.fillStyle = f.tint
          ? "rgba(147,197,253," + fa.toFixed(3) + ")"
          : "rgba(255,255,255," + fa.toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(fx, f.y, f.r, 0, 6.2832); ctx.fill();
      }

      // 골드 빛 입자(반짝임)
      for (i = 0; i < sparks.length; i++) {
        var sp = sparks[i];
        sp.y += sp.vy * dt;
        if (sp.y > H + 10) { sp.y = -10; sp.x = Math.random() * W; }
        var sx = sp.x + Math.sin(t * sp.sw + sp.ph) * sp.sway;
        var sa = sp.a * (0.25 + 0.75 * Math.abs(Math.sin(t * sp.tw + sp.ph)));
        ctx.fillStyle = "rgba(251,191,36," + (sa * 0.28).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(sx, sp.y, sp.r * 3.4, 0, 6.2832); ctx.fill();
        ctx.fillStyle = "rgba(252,211,77," + sa.toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(sx, sp.y, sp.r, 0, 6.2832); ctx.fill();
        ctx.strokeStyle = "rgba(252,211,77," + (sa * 0.55).toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - sp.r * 2.6, sp.y); ctx.lineTo(sx + sp.r * 2.6, sp.y);
        ctx.moveTo(sx, sp.y - sp.r * 2.6); ctx.lineTo(sx, sp.y + sp.r * 2.6);
        ctx.stroke();
      }

      // 은은한 산타 선물박스 포인트
      for (i = 0; i < gifts.length; i++) {
        var gf = gifts[i];
        gf.y += gf.vy * dt;
        if (gf.y > H + gf.s * 2) { gf.y = -gf.s * 2; gf.x = Math.random() * W; }
        drawGift(gf, t);
      }

      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (running) return;
      running = true;
      lastT = 0;
      rafId = window.requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    sizeCanvas();
    seedParticles();
    start();

    // 모바일 주소창 변화처럼 높이만 살짝 바뀌는 리사이즈는 입자를 유지하고 크기만 맞춘다.
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var prevW = W;
        sizeCanvas();
        if (Math.abs(W - prevW) > 60 || !flakes.length) seedParticles();
      }, 180);
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });

    if (reduceMq && reduceMq.addEventListener) {
      reduceMq.addEventListener("change", function () {
        if (!reduceMq.matches) return;
        stop();
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      });
    }
  })();

  /* ---------- 10. ❤️ 좋아요 / 응원하기 — 하트·🎁 산타 선물박스 퐁퐁 ---------- */
  (function initCheer() {
    var cheerBtn = document.getElementById("cheerBtn");
    var cheerCount = document.getElementById("cheerCount");
    var cheerFx = document.getElementById("cheerFx");
    if (!cheerBtn || !cheerCount || !cheerFx) return;

    var CHEER_SEED = 128;                      // 기본 시드(표시용) — 클릭 누적을 더한다
    var CHEER_KEY = "mathprojisa_cheer_clicks_v1";
    var cheerClicks = 0;
    try {
      var savedClicks = parseInt(window.localStorage.getItem(CHEER_KEY), 10);
      if (isFinite(savedClicks) && savedClicks > 0) cheerClicks = savedClicks;
    } catch (err) { /* 저장소를 못 쓰는 환경에서도 동작 */ }

    var cheerReduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var CHEER_POOL = seasonOn
      ? [{ e: "❤️", w: 27 }, { e: "💖", w: 19 }, { e: "🎁", w: 30 }, { e: "✨", w: 13 }, { e: "🎄", w: 7 }, { e: "🎁", w: 4 }]
      : [{ e: "❤️", w: 40 }, { e: "💖", w: 28 }, { e: "✨", w: 16 }, { e: "🎁", w: 16 }];

    function renderCheer(animate) {
      cheerCount.textContent = (CHEER_SEED + cheerClicks).toLocaleString("ko-KR");
      if (!animate) return;
      var box = cheerCount.parentNode;
      box.classList.remove("is-bump");
      void box.offsetWidth;
      box.classList.add("is-bump");
    }
    renderCheer(false);

    function pickEmoji() {
      var total = 0, i;
      for (i = 0; i < CHEER_POOL.length; i++) total += CHEER_POOL[i].w;
      var r = Math.random() * total;
      for (i = 0; i < CHEER_POOL.length; i++) {
        r -= CHEER_POOL[i].w;
        if (r <= 0) return CHEER_POOL[i].e;
      }
      return CHEER_POOL[0].e;
    }

    function spawnParticles(n) {
      if (cheerReduce && cheerReduce.matches) return;
      var fw = cheerFx.offsetWidth || cheerBtn.offsetWidth || 240;
      var fh = cheerFx.offsetHeight || cheerBtn.offsetHeight || 56;
      var active = cheerFx.children.length;
      if (active > 90) {
        var cut = active - 70;
        for (var c = 0; c < cut; c++) {
          if (cheerFx.firstChild) cheerFx.removeChild(cheerFx.firstChild);
        }
      }
      for (var i = 0; i < n; i++) {
        var p = document.createElement("span");
        p.className = "cheer-p";
        p.textContent = pickEmoji();
        var big = Math.random() < 0.26;
        var scale = big ? (1.25 + Math.random() * 0.4) : (0.72 + Math.random() * 0.42);
        var ox = (0.16 + Math.random() * 0.68) * fw;
        var oy = fh * (0.42 + Math.random() * 0.16);
        var rise = 120 + Math.random() * 150;
        var dx = (Math.random() - 0.5) * 170;
        var rot = (Math.random() - 0.5) * 70;
        var dur = 1150 + Math.random() * 650;
        var delay = Math.round(Math.random() * 90);
        p.style.left = ox.toFixed(1) + "px";
        p.style.top = oy.toFixed(1) + "px";
        p.style.setProperty("--dx", dx.toFixed(0) + "px");
        p.style.setProperty("--rise", rise.toFixed(0) + "px");
        p.style.setProperty("--rot", rot.toFixed(0) + "deg");
        p.style.setProperty("--s", scale.toFixed(2));
        p.style.setProperty("--dur", Math.round(dur) + "ms");
        p.style.setProperty("--delay", delay + "ms");
        p.addEventListener("animationend", function () {
          if (this.parentNode) this.parentNode.removeChild(this);
        });
        cheerFx.appendChild(p);
      }
    }

    cheerBtn.addEventListener("click", function () {
      cheerClicks += 1;
      try { window.localStorage.setItem(CHEER_KEY, String(cheerClicks)); } catch (err) { /* 무시 */ }
      renderCheer(true);
      spawnParticles(13);
      cheerBtn.classList.remove("is-cheering");
      void cheerBtn.offsetWidth;
      cheerBtn.classList.add("is-cheering");
    });
    cheerBtn.addEventListener("animationend", function (e) {
      if (e.animationName === "cheerBeat") cheerBtn.classList.remove("is-cheering");
    });
  })();
})();
