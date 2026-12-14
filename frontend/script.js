const form = document.querySelector('form');
const result = document.querySelector('#prediction-result');
const submitButton = form.querySelector('button[type="submit"]');
const predictionUrl = 'https://heartdisease-prediction-1-fj3q.onrender.com/predict';

form.addEventListener('submit', async (event) => {
    event.preventDefault(); // Prevent the default form submission behavior
    result.textContent = ''; // Clear previous result
    result.classList.remove('prediction-card');
    submitButton.disabled = true; // Disable the submit button to prevent multiple submissions
    const data = Object.fromEntries(
      [...new FormData(form)].map(([key, value]) => [key, Number(value)])
    );
    submitButton.textContent = 'Predicting...'; // Update button text to indicate processing
    try {
      const res = await fetch(predictionUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const output = await res.json();
      if (res.ok && typeof output.prediction === 'string') {
        const match = output.prediction.match(/^(.*?)\s+Confidence:\s*(\d+(?:\.\d+)?)%$/);
        if (match) {
          const message = document.createElement('span');
          message.className = 'prediction-message';
          message.textContent = match[1];

          const confidence = document.createElement('span');
          confidence.className = 'confidence-score';
          confidence.textContent = `Confidence: ${match[2]}%`;

          result.classList.add('prediction-card');
          result.replaceChildren(message, confidence);
        } else {
          result.textContent = output.prediction;
        }
      } else {
        result.textContent = "Error: " + JSON.stringify(output.detail);
      }
    } catch (err) {
      result.textContent = "Could not get a response from the server.";
    }
    finally{
        submitButton.disabled = false; // Re-enable the submit button
        submitButton.textContent = 'Predict'; // Reset button text
    }
});