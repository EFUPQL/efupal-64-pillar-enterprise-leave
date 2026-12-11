(() => {
  const pilotForm = document.getElementById("pilot-form");
  const pilotStatus = document.getElementById("pilot-status");
  const pilotEndpoint = window.EFUPAL_PILOT_WEBHOOK || "";

  if (pilotForm && pilotStatus) {
    pilotForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      pilotStatus.classList.remove("error");
      pilotStatus.textContent = "";
      if (!pilotForm.reportValidity()) return;

      const data = new FormData(pilotForm);
      const request = {
        contact_email: String(data.get("contact_email") || "").trim().toLowerCase(),
        company_name: String(data.get("company_name") || "").trim(),
        job_title: String(data.get("job_title") || "").trim(),
        ai_use_case: String(data.get("ai_use_case") || "").trim(),
        desired_outcome: String(data.get("desired_outcome") || "").trim(),
        privacy_consent: data.get("privacy_consent") === "on",
        company_site: String(data.get("company_site") || "").trim(),
      };

      if (!pilotEndpoint) {
        pilotStatus.classList.add("error");
        pilotStatus.textContent = "Pilot intake is not configured yet. Please contact hello@efupal.com.";
        return;
      }

      const button = pilotForm.querySelector('button[type="submit"]');
      if (button) button.disabled = true;
      pilotStatus.textContent = "Submitting your request…";

      try {
        const response = await fetch(pilotEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(request),
          credentials: "omit",
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.ok !== true) {
          throw new Error(result.error || `Request failed (${response.status})`);
        }
        pilotStatus.textContent = result.message || "Request received. Our team will follow up after reviewing scope and fit.";
        pilotForm.reset();
      } catch (error) {
        pilotStatus.classList.add("error");
        pilotStatus.textContent = error instanceof Error ? error.message : "Could not submit the request. Try again later.";
      } finally {
        if (button) button.disabled = false;
      }
    });
  }

})();
