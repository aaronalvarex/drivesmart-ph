/* Built-in explanations (used when the AI is not available). Same messages as the Android app. */
const FEEDBACK = {
  "traffic-light": {
    "STOP": "You should stop and wait before proceeding.",
    "SLOW DOWN": "Slow down and proceed with caution.",
    "GO": "You may proceed when it is safe.",
    "GO WITH CAUTION": "Proceed carefully and watch for pedestrians or other road users."
  },
  pedestrian: {
    "STOP": "You should yield to the pedestrian crossing within the crosswalk.",
    "SLOW DOWN": "Reduce your speed so you have enough time and distance to react if the pedestrian steps onto the road.",
    "GO": "The crosswalk is clear, so you may proceed when it is safe.",
    "GO WITH CAUTION": "Proceed carefully while remaining alert to pedestrians, since visibility or the situation is not fully clear."
  },
  "right-of-way": {
    VEHICLE_RIGHT: "The vehicle on your left yields to the vehicle on the right.",
    VEHICLE_IN_INTERSECTION: "A vehicle approaching an intersection yields to a vehicle already within it.",
    LEFT_TURN: "Yield to the vehicle turning left across your line of travel when the LTO rule applies.",
    PEDESTRIAN: "Vehicles on the highway yield to pedestrians crossing within a crosswalk in the specified district situation.",
    ENTER_HIGHWAY: "Yield to vehicles already approaching on the highway.",
    YOUR_PRIORITY: "You already have the right-of-way, so you may proceed.",
    FULL_STOP_REQUIRED: "A complete stop is required for safety, regardless of who technically has the right-of-way.",
    WAIT_FOR_GAP: "Wait until there is a safe gap before moving."
  },
  "lane-use": {
    "STAY IN LANE": "Remain in your lane when there is no safe or necessary lane change.",
    "CHANGE LEFT": "Move to the left lane only when it is safe and clear.",
    "CHANGE RIGHT": "Move to the right lane only when it is safe and clear.",
    "WAIT": "Wait until the lane change can be made safely."
  }
};

function feedbackFor(module, answer, category) {
  const m = FEEDBACK[module] || {};
  return m[answer] || m[category] || "Follow the proper procedure for this situation.";
}

function offlineExplanation(module, q, chosen) {
  let t = "The correct answer is " + q.answer + ". " + feedbackFor(module, q.answer, q.category);
  if (!chosen) t += " Time ran out before you answered.";
  else if (chosen !== q.answer) t += " Your answer (" + chosen + ") does not match what the rule requires in this situation.";
  return t;
}

module.exports = { feedbackFor, offlineExplanation };
