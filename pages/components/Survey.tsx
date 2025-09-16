'use client'

import { useCallback, useEffect } from 'react';
import 'survey-core/survey-core.css';
import { Model } from 'survey-core'
import { Survey } from 'survey-react-ui'

// const SURVEY_ID = 1;

const surveyJson = {
  elements: [{
    name: "survey_key",
    title: "Enter the key to start the survey:",
    type: "text"
  }]
};

export default function SurveyComponent({ onValidation }: { onValidation?: (isValid: boolean) => void }) {
  const survey = new Model(surveyJson);

  const alertResults = useCallback((sender: Model) => {
    const results = JSON.stringify(sender.data);
    alert(results);
    // saveSurveyResults(
    //   "https://your-web-service.com/" + SURVEY_ID,
    //   sender.data
    // )
  }, []);

  survey.onComplete.add(alertResults);

  // Notify parent component about validation
  useEffect(() => {
    if (onValidation) {
      const isValid = surveyJson.elements.length > 0; // Example validation logic
      onValidation(isValid);
    }
  }, [onValidation]);

  return (
    <Survey model={survey} />
  );
}

// function saveSurveyResults(url: string, json: object) {
//   fetch(url, {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json;charset=UTF-8'
//     },
//     body: JSON.stringify(json)
//   })
//   .then(response => {
//     if (response.ok) {
//       // Handle success
//     } else {
//       // Handle error
//     }
//   })
//   .catch(error => {
//     // Handle error
//   });
// }