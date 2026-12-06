const feedbackForm = document.querySelector("#feedback-form");

if (feedbackForm) {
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
