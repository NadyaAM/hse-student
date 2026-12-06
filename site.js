window.onload = function () {
  initializeFeedbackForm();
  initializeCampusMap();
  initializeChat();
};

function initializeFeedbackForm() {
  const feedbackForm = document.querySelector("#feedback-form");
  if (!feedbackForm) return;
  const message = document.querySelector("#message");
  const count = document.querySelector("#count");
  const rating = document.querySelector("#rating");
  const ratingValue = document.querySelector("#rating-value");
  const preview = document.querySelector("#preview");
  const previewData = document.querySelector("#preview-data");

  function updateOutputs() {
    count.value = message.value.length + " из " + message.maxLength + " символов";
    ratingValue.value = rating.value;
  }

  function addPreviewRow(label, value) {
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    previewData.append(term, description);
  }

  feedbackForm.addEventListener("input", function () {
    message.setCustomValidity("");
    updateOutputs();
  });

  feedbackForm.addEventListener("reset", function () {
    message.setCustomValidity("");
    requestAnimationFrame(updateOutputs);
  });

  feedbackForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (message.value.trim().length < 10) {
      message.setCustomValidity("Введите не менее 10 символов без пробелов по краям.");
      message.reportValidity();
      return;
    }

    const data = new FormData(feedbackForm);
    previewData.replaceChildren();
    addPreviewRow("Имя", data.get("name"));
    addPreviewRow("Электронная почта", data.get("email"));
    addPreviewRow("Тема", data.get("topic"));
    addPreviewRow("Сообщение", data.get("message"));
    addPreviewRow("Читатель", data.get("role"));
    addPreviewRow("Оценка сайта", data.get("rating") + " из 5");
    preview.showModal();
  });

  // Поля активируются после подключения обработчика предпросмотра.
  feedbackForm.querySelectorAll("[disabled]").forEach(function (control) {
    control.disabled = false;
  });
  updateOutputs();
}

function initializeCampusMap() {
  const container = document.querySelector("#campus-map");
  if (!container) return;

  const status = document.querySelector("#campus-map-status");
  const reset = document.querySelector("#campus-reset");
  const leaflet = window.L;
  if (!leaflet) {
    status.textContent = "Интерактивная карта не загрузилась. Ссылка на OpenStreetMap доступна ниже.";
    return;
  }

  const campus = [55.80333, 37.40980];
  const initialZoom = 16;
  container.hidden = false;
  status.textContent = "Загружаем карту…";

  const map = leaflet.map(container, {
    scrollWheelZoom: false,
    zoomControl: false,
  }).setView(campus, initialZoom);

  leaflet.control.zoom({
    zoomInTitle: "Приблизить карту",
    zoomOutTitle: "Отдалить карту",
  }).addTo(map);

  const tiles = leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  });
  tiles.on("tileload", function () {
    status.hidden = true;
  });
  tiles.on("tileerror", function () {
    if (!status.hidden) {
      status.textContent = "Изображение карты временно недоступно. Можно открыть адрес по ссылке ниже.";
    }
  });
  tiles.addTo(map);

  const marker = leaflet.marker(campus, {
    title: "МИЭМ НИУ ВШЭ, Таллинская улица, 34",
    icon: leaflet.divIcon({
      className: "campus-marker",
      iconSize: [19, 19],
    }),
  }).addTo(map);
  marker.bindPopup("<strong>МИЭМ НИУ ВШЭ</strong><br>Таллинская улица, 34");

  reset.hidden = false;
  reset.addEventListener("click", function () {
    map.setView(campus, initialZoom, { animate: false });
    marker.openPopup();
  });
}

const chatTopics = [
  {
    words: /^(карт|корпус|адрес|таллин|строгин|миэм|добрат)/,
    replies: [
      "Занятия проходят в корпусе МИЭМ на Таллинской улице, 34. На странице «Студенческая жизнь» есть интерактивная карта.",
      "Ищи метку МИЭМ в разделе «Корпус МИЭМ на карте». Там можно приблизить карту и посмотреть окрестности.",
    ],
  },
  {
    words: /^(учеб|учусь|учишь|пар[аыоуе]|парам|пар$|расписан|лекци|семинар|лице|вышк)/,
    replies: [
      "С Вышкой я познакомилась в 10-м классе, когда поступила в Лицей при ВШЭ.",
      "Расписание моей недели есть на странице «Студенческая жизнь». По дням можно перейти по ссылкам над таблицей.",
      "Вышка научила меня совмещать учёбу с работой и другими занятиями, даже когда дедлайнов много.",
    ],
  },
  {
    words: /^(проект|спутник|сним|дпо|лаборатор)/,
    replies: [
      "Один из моих проектов связан с обработкой спутниковых снимков для космической лаборатории НИУ ВШЭ.",
      "Ещё я работала над системой для создания и продвижения программ дополнительного профессионального образования.",
    ],
  },
  {
    words: /^(вокал|музык|песн|пою|петь|репетиц|студи|микрофон|голос)/,
    replies: [
      "Занимаюсь вокалом профессионально. Между занятиями стараюсь успеть на репетицию.",
      "Когда есть свободное время, записываюсь на студии. Вокал для меня — важная часть жизни.",
    ],
  },
  {
    words: /^(преподав|образован|русск|учител)/,
    replies: [
      "С детства мечтаю стать преподавателем. Сейчас работаю в сфере образования и учу русскому языку.",
      "Между занятиями я посвящаю время преподаванию. Особенно люблю объяснять русский язык.",
    ],
  },
  {
    words: /^(привет|здравств|здравия|спасибо)/,
    replies: [
      "Привет! О чём тебе хочется узнать: об учёбе, проектах или вокале?",
      "Рада сообщению! Можешь спросить меня про пары, преподавание или корпус МИЭМ.",
    ],
  },
];

function chooseChatReply(message, hasAudio, previousReply) {
  const words = message.toLocaleLowerCase("ru").replace(/ё/g, "е").match(/[а-яa-z]+/g) || [];
  const matches = chatTopics.filter(function (topic) {
    return words.some((word) => topic.words.test(word));
  });
  if (!matches.length) {
    return hasAudio
      ? "Голосовое появилось в чате. Чтобы получить ответ по теме, добавь к следующей записи подпись, например «проекты» или «вокал»."
      : "Попробуй спросить про учёбу, проекты, преподавание, вокал или корпус.";
  }

  const replies = matches.flatMap((topic) => topic.replies);
  const choices = replies.filter((reply) => reply !== previousReply);
  return choices[Math.floor(Math.random() * choices.length)];
}

function initializeChat() {
  const form = document.querySelector("#chat-form");
  if (!form) return;

  const controls = document.querySelector("#chat-controls");
  const input = document.querySelector("#chat-message");
  const log = document.querySelector("#chat-log");
  const send = document.querySelector("#chat-send");
  const record = document.querySelector("#chat-record");
  const stop = document.querySelector("#chat-stop");
  const discard = document.querySelector("#chat-discard");
  const draft = document.querySelector("#chat-draft");
  const playback = document.querySelector("#chat-playback");
  const status = document.querySelector("#chat-status");
  const help = document.querySelector("#chat-help");
  const canRecord = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

  let recording = null;
  let requestingMic = false;
  let recordingRequest = 0;
  let audioDraft = "";
  let previousReply = "";

  function updateControls() {
    record.hidden = Boolean(recording);
    record.disabled = !canRecord || requestingMic || Boolean(audioDraft);
    stop.hidden = !recording;
    stop.disabled = !recording || recording.recorder.state !== "recording";
    send.disabled = Boolean(recording) || requestingMic;
  }

  function appendMessage(author, text, audioUrl) {
    const bubble = document.createElement("article");
    bubble.className = author === "Вы" ? "chat-bubble is-own" : "chat-bubble";

    const name = document.createElement("strong");
    name.textContent = author;
    bubble.append(name);

    if (text) {
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      bubble.append(paragraph);
    }

    if (audioUrl) {
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.preload = "metadata";
      audio.src = audioUrl;
      audio.setAttribute("aria-label", "Голосовое сообщение");
      bubble.append(audio);
    }

    log.append(bubble);
    log.scrollTop = log.scrollHeight;
  }

  function releaseStream(stream) {
    stream.getTracks().forEach((track) => track.stop());
  }

  function clearDraft() {
    playback.pause();
    playback.removeAttribute("src");
    playback.load();
    draft.hidden = true;
    audioDraft = "";
  }

  function finishCapture(capture) {
    clearTimeout(capture.timeout);
    releaseStream(capture.stream);
    recording = null;
  }

  function stopRecording() {
    if (!recording || recording.recorder.state !== "recording") return;
    recording.recorder.stop();
    stop.disabled = true;
    status.textContent = "Подготавливаем запись…";
  }

  async function startRecording() {
    if (!canRecord || requestingMic || recording || audioDraft) return;

    const request = ++recordingRequest;
    requestingMic = true;
    status.textContent = "Ожидаем разрешения на доступ к микрофону…";
    updateControls();

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (request !== recordingRequest) {
        releaseStream(stream);
        return;
      }

      const recorder = new MediaRecorder(stream);
      const capture = { stream, recorder, chunks: [], timeout: null };

      recorder.addEventListener("dataavailable", function (event) {
        if (event.data.size) capture.chunks.push(event.data);
      });

      recorder.addEventListener("stop", function () {
        if (recording !== capture) return;

        finishCapture(capture);
        if (capture.chunks.length) {
          const type = recorder.mimeType || capture.chunks[0].type;
          audioDraft = URL.createObjectURL(new Blob(capture.chunks, { type }));
          playback.src = audioDraft;
          draft.hidden = false;
          status.textContent = "Запись готова. Прослушайте её или нажмите «Отправить».";
        } else {
          status.textContent = "Запись пустая. Попробуйте записать сообщение ещё раз.";
        }
        updateControls();
        if (audioDraft) send.focus();
        else record.focus();
      });

      recorder.addEventListener("error", function () {
        if (recording !== capture) return;
        finishCapture(capture);
        status.textContent = "Не удалось записать звук. Можно попробовать ещё раз или написать сообщение.";
        updateControls();
        record.focus();
      });

      recorder.start();
      recording = capture;
      capture.timeout = setTimeout(stopRecording, 60_000);
      status.textContent = "Идёт запись. Нажмите «Остановить запись», когда закончите.";
    } catch (error) {
      if (stream) releaseStream(stream);
      if (request !== recordingRequest) return;
      status.textContent = error.name === "NotAllowedError"
        ? "Доступ к микрофону отклонён. Можно отправить текст или разрешить микрофон в настройках сайта."
        : "Микрофон недоступен. Можно отправить текст или попробовать записать ещё раз.";
    } finally {
      if (request === recordingRequest) {
        requestingMic = false;
        updateControls();
        if (recording) stop.focus();
      }
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (recording || requestingMic) return;

    const message = input.value.trim();
    const audioUrl = audioDraft;
    if (!message && !audioUrl) {
      status.textContent = "Напишите сообщение или запишите голосовое.";
      input.focus();
      return;
    }

    appendMessage("Вы", message, audioUrl);
    const reply = chooseChatReply(message, Boolean(audioUrl), previousReply);
    appendMessage("Автор · автоответ", reply);
    previousReply = reply;
    input.value = "";
    if (audioUrl) clearDraft();
    status.textContent = "Сообщение добавлено в чат.";
    updateControls();
    input.focus();
  });

  record.addEventListener("click", startRecording);
  stop.addEventListener("click", stopRecording);
  discard.addEventListener("click", function () {
    URL.revokeObjectURL(audioDraft);
    clearDraft();
    status.textContent = "Запись удалена.";
    updateControls();
    record.focus();
  });

  window.addEventListener("pagehide", function () {
    recordingRequest++;
    requestingMic = false;
    if (recording) {
      const capture = recording;
      finishCapture(capture);
      if (capture.recorder.state === "recording") capture.recorder.stop();
    }
    status.textContent = "";
    updateControls();
  });

  if (!canRecord) {
    help.textContent = "Запись звука здесь недоступна. Откройте страницу по HTTPS в браузере с поддержкой записи. Текстовый чат доступен.";
  }
  controls.disabled = false;
  updateControls();
}
