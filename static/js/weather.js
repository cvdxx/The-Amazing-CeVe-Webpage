/* =============================================
   Draggable & Expandable Weather Widget
   ============================================= */
(function () {
  const widget = document.getElementById("weather-widget");
  if (!widget) return;

  /* ---- Toggle collapse / expand ---- */
  const toggleBtn = widget.querySelector(".widget-toggle");
  let collapsed = false;

  toggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    collapsed = !collapsed;
    widget.classList.toggle("collapsed", collapsed);
    toggleBtn.innerHTML = collapsed
      ? '<i class="fa-solid fa-chevron-down"></i>'
      : '<i class="fa-solid fa-chevron-up"></i>';
  });

  /* ---- Dragging ---- */
  let isDragging = false;
  let startX, startY, origLeft, origTop;

  function getPos() {
    const rect = widget.getBoundingClientRect();
    return { left: rect.left, top: rect.top };
  }

  widget.addEventListener("mousedown", (e) => {
    if (e.target === toggleBtn || toggleBtn.contains(e.target)) return;
    isDragging = true;
    widget.classList.add("dragging");

    const pos = getPos();
    widget.style.right = "auto";
    widget.style.left = pos.left + "px";
    widget.style.top = pos.top + "px";

    startX = e.clientX;
    startY = e.clientY;
    origLeft = pos.left;
    origTop = pos.top;

    e.preventDefault();
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const newLeft = Math.max(0, Math.min(window.innerWidth - widget.offsetWidth, origLeft + dx));
    const newTop = Math.max(0, Math.min(window.innerHeight - widget.offsetHeight, origTop + dy));
    widget.style.left = newLeft + "px";
    widget.style.top = newTop + "px";
  });

  document.addEventListener("mouseup", () => {
    if (isDragging) {
      isDragging = false;
      widget.classList.remove("dragging");
    }
  });

  /* Touch support */
  widget.addEventListener("touchstart", (e) => {
    if (e.target === toggleBtn || toggleBtn.contains(e.target)) return;
    isDragging = true;
    widget.classList.add("dragging");

    const pos = getPos();
    widget.style.right = "auto";
    widget.style.left = pos.left + "px";
    widget.style.top = pos.top + "px";

    const touch = e.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;
    origLeft = pos.left;
    origTop = pos.top;
  }, { passive: true });

  document.addEventListener("touchmove", (e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    const newLeft = Math.max(0, Math.min(window.innerWidth - widget.offsetWidth, origLeft + dx));
    const newTop = Math.max(0, Math.min(window.innerHeight - widget.offsetHeight, origTop + dy));
    widget.style.left = newLeft + "px";
    widget.style.top = newTop + "px";
  }, { passive: true });

  document.addEventListener("touchend", () => {
    isDragging = false;
    widget.classList.remove("dragging");
  });

  /* ---- Fetch weather ---- */
  function showLoading() {
    widget.querySelector(".widget-temp").textContent = "—°F";
    widget.querySelector(".widget-city").textContent = "Locating…";
  }

  function showError(msg) {
    const existing = widget.querySelector(".widget-error");
    if (existing) existing.remove();
    const el = document.createElement("div");
    el.className = "widget-error";
    el.textContent = msg;
    widget.appendChild(el);
  }

  function populateWeather(data) {
    const existing = widget.querySelector(".widget-error");
    if (existing) existing.remove();

    widget.querySelector(".widget-temp").textContent = `${data.temp}°F`;
    widget.querySelector(".widget-city").textContent = `${data.city}, ${data.country}`;
    widget.querySelector("#w-feels").textContent = `${data.feels_like}°F`;
    widget.querySelector("#w-humidity").textContent = `${data.humidity}%`;
    widget.querySelector("#w-wind").textContent = `${data.wind_speed} mph`;
    widget.querySelector("#w-visibility").textContent = `${data.visibility} mi`;
    widget.querySelector("#w-desc").textContent = data.description;

    const iconEl = widget.querySelector(".weather-icon");
    iconEl.src = `https://openweathermap.org/img/wn/${data.icon}@2x.png`;
    iconEl.alt = data.description;
  }

  function fetchWeather(lat, lon) {
    fetch(`/api/weather?lat=${lat}&lon=${lon}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          showError(data.error);
        } else {
          populateWeather(data);
        }
      })
      .catch(() => showError("Could not load weather."));
  }

  showLoading();

  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
      () => showError("Location access denied.")
    );
  } else {
    showError("Geolocation not supported.");
  }
})();
