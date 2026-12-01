/* Text of the Settings > About dialogs. The Sign-up page also opens Terms of Service and Privacy Policy from here. */
window.INFO_CONTENT = {
  how: ["How to Use", `Welcome to DriveSmart PH!

1. CREATE AN ACCOUNT AND LOG IN
Create an account with your first name, last name, a username, a password, and a security question with your answer. Next time, log in with your username and password. Your scores and progress are saved to your account, so you can continue on any device. If you forget your password, click "Forgot password?" on the Log In page and answer your security question. Use Profile > Log Out when you are done, especially on a shared computer.

2. HOME
From the Home screen, you can access the Simulator, Road Signs, and Traffic Rules modules. It also shows your Driver Readiness Level.

3. SIMULATOR
Choose from four driving scenarios: Traffic Light, Pedestrian Crossing, Right-of-Way, and Lane Use. Each round has 10 situations in random order, and the choices are shuffled every time.
- Every question has its own countdown timer (20 seconds by default, and it starts again for each question). If time runs out, the question counts as incorrect.
- Click a choice. It turns green if it is correct or red if it is incorrect. The correct answer is not shown yet.
- Click Next to continue. Use Previous (or the numbers above the question) to look at your earlier answers. You cannot change an answer after you give it.
- After the last question you see your result. Click Review Answers to see the correct answer for every question and to use Explain why (AI).

4. ROAD SIGNS
Browse common Philippine road signs and their meanings.

5. TRAFFIC RULES
Read up on traffic rules and regulations grouped by topic (turning, right-of-way, parking, and more).

6. PROFILE
View your Driver Readiness Level, your best score and number of rounds for each simulator, and your weak topics. You can also edit your name, clear your progress, delete your account, or log out here.

7. SETTINGS
Turn simulator sound effects on or off, open the link and QR code to share the app, and access this help section along with our FAQ, Privacy Policy, Terms of Service, and About page. The FAQ (in the menu) answers common questions about accounts, the simulator, the AI features, and using the app.

8. AI FEATURES
DriveSmart PH includes four AI features:

- Adaptive Practice: Every answer is saved per topic (for example, the yellow light). Topics you missed recently appear more often in your next round. Topics you have not tried yet also appear so you can explore them. In the Simulator menu, a "Focus" tag shows the topics that need more practice.

- AI Coach: After each round, the Result screen shows your weakest topics, a short coaching message, and the module we recommend you try next. The Home and Profile screens show your Driver Readiness Level (Beginner, Improving, or Road-Ready) once you have answered at least 10 questions. Click "How is this computed?" to see the formulas with your own numbers.

- AI Explanation: In Review Answers, every question has an "Explain why (AI)" button, whether your answer was correct or not. If the AI is not available, a built-in explanation is shown instead.

- Ask DriveSmart: Click the "Ask DriveSmart" button at the top to ask about Philippine traffic rules or road signs. You can also click "Ask AI" on any road sign card. If the AI is not available, the chatbot searches the app's own Traffic Rules and Road Signs.

9. USING THE APP ON YOUR PHONE
DriveSmart PH is a website. Open https://drivesmart-ph.vercel.app in the browser of any phone, tablet, or computer. You do not need to install anything and you can use mobile data or Wi-Fi. Log in with the same account on any device and your progress will be there. To open it like an app, use your browser menu > Add to Home screen (or Install app). In Settings > Share the app you can copy the link or scan a QR code that opens the app.`],

  privacy: ["Privacy Policy", `DriveSmart PH was built as an academic project. This policy explains what information the app saves and how it is used.

INFORMATION WE SAVE
When you create an account:
• Your first name and last name
• Your username
• Your password, saved only as a salted hash (the app cannot read your password)
• Your security question and your answer to it. The answer is saved only as a salted hash, and it is used only to reset your password

When you use the simulators:
• Each round you play (simulator, score, date and time)
• Each answer you give (the question, the choice you picked, whether it was correct, and how many seconds you took)

On your device only:
• Your sound on/off preference (browser local storage)
• A login cookie that keeps you signed in for up to 7 days. It is not used for tracking.

WHERE IT IS STORED
Your account and progress are stored in the online database (MySQL-compatible) of this project, and the website is hosted on Vercel. They are not sold or shared with any third party. They are used only to log you in, save your progress, choose practice questions, and compute your AI Coach results.

AI FEATURES AND YOUR DATA
Adaptive Practice, the AI Coach, and the Driver Readiness Level are calculated by the app's own server from your saved answers. Nothing is sent to an AI service for these.

Explain why (AI) and Ask DriveSmart are the exception. When you use them, only the text needed to answer is sent through the app's server to an AI service (a large language model): the scenario question, the choice you picked, the correct answer, or the message you type (plus up to your last 6 chat messages). Your name, username, password, security answer, and scores are not sent. Please do not type personal information into the chatbot. Explanations may be saved in the database so the same question does not need to be asked again. Chat messages are not saved.

DATA REMOVAL
• Profile > Clear Data deletes all your rounds, scores, and answers. Your account stays.
• Profile > Delete Account deletes your account and everything linked to it.

SECURITY
Passwords are hashed and login sessions expire after 7 days. No system is completely secure, so please use a password that you do not use anywhere else.

CHANGES TO THIS POLICY
As this is a student-developed application, this policy may be updated as the project is improved.`],

  terms: ["Terms of Service", `By using DriveSmart PH, you agree to the following terms:

1. EDUCATIONAL PURPOSE ONLY
DriveSmart PH is a student project developed for academic purposes. It is designed to help users review basic Philippine traffic rules and driving scenarios in a fun and interactive way.

2. NOT AN OFFICIAL REVIEWER
This app is NOT an official LTO (Land Transportation Office) reviewer or licensing tool. It should not be treated as a substitute for official driving lessons, LTO reviewers, or actual road experience.

3. ACCURACY OF CONTENT
While the developers aim to keep scenarios and information accurate and aligned with general traffic rules, the app may contain simplifications or errors. Always refer to official LTO materials and licensed instructors for authoritative guidance.

4. USE AT YOUR OWN DISCRETION
The developers are not liable for any decisions made based solely on this app. Users are encouraged to apply proper judgment and follow actual traffic laws while driving.

5. NO WARRANTY
This app is provided "as is" without warranties of any kind, as it is a work-in-progress academic project.

6. YOUR ACCOUNT
You are responsible for keeping your password private and for what happens under your account. Please give your real first and last name, and do not try to access other users' accounts or disrupt the app. You can delete your account at any time in Profile > Delete Account.

7. AI-GENERATED CONTENT
The Explain why (AI) and Ask DriveSmart features use artificial intelligence to generate answers. AI answers can be incomplete or wrong. They are study aids only, not legal advice and not official LTO guidance. Always confirm with official LTO materials and licensed instructors.

8. AI RECOMMENDATIONS
The Adaptive Practice, AI Coach, and Driver Readiness Level are based only on your answers inside this app. They are not an official assessment of your driving ability or readiness for a license exam.`],

  about: ["About DriveSmart PH", `DriveSmart PH
Version 2.3.0
Online: https://drivesmart-ph.vercel.app

DriveSmart PH is a web-based driving simulator and reviewer application designed to help users practice and understand Philippine traffic rules — including traffic lights, pedestrian crossings, right-of-way situations, lane use, road signs, and general traffic regulations.

This app was developed as a final project for IT 105 - Application Development and Emerging Technologies, under BSIT 2B.

Instructor: Ronalyn B. Furio

Developed by:
• Alvarez, Aaron A.
• Barena, Barbie Jane O.
• Bonum, Zainth Drika D.
• Getomo, John Joshua G.
• Villareal, Sherish D.

AI FEATURES
DriveSmart PH applies Artificial Intelligence, an emerging technology, to the app:
- Adaptive Practice: picks more questions from the topics you find difficult.
- AI Coach: shows your weak topics, recommends your next module, and gives a Driver Readiness Level.
- AI Explanation: explains the answer to every question in the Review.
- Ask DriveSmart: a chatbot for Philippine traffic rules and road signs.

Thank you for using DriveSmart PH!`]
};

/* Frequently Asked Questions (opened from the FAQ button in the menu, Settings, and the Log In page) */
window.FAQ = [
  { cat: "Account", items: [
    { q: "How do I create an account?", a: "On the Log In page, click \"Create an account\". Enter your first name, last name, a username (3 to 24 letters, numbers, or underscore), a password (at least 8 characters with a letter and a number), a security question with your answer, and agree to the Terms of Service and Privacy Policy." },
    { q: "I forgot my password. What should I do?", a: "On the Log In page, click \"Forgot password?\". Type your username, answer your security question, then type a new password twice. You will be logged out on all devices after the reset. If you give a wrong answer 5 times, you must wait 15 minutes before trying again." },
    { q: "What is the security question for?", a: "It is only used to reset your password. Your answer is not case sensitive and it is saved as a hash, so the app cannot read it. You can change it in Profile > Edit Profile (you need your current password)." },
    { q: "Why can't I log in?", a: "Check your username and password. Passwords are case sensitive. After 5 wrong passwords, login is locked for 5 minutes. If you forgot the password, use \"Forgot password?\" on the Log In page." },
    { q: "Can I change my username?", a: "No. The username is your login name and it cannot be changed. You can change your first name and last name in Profile > Edit Profile." },
    { q: "Will my progress follow me to another device?", a: "Yes. Your account and scores are saved online. Log in with the same username and password on any phone, tablet, or computer, and your progress will be there." },
    { q: "Why was I logged out?", a: "You stay logged in for up to 7 days on a device. You are also logged out after you press Log Out, after you reset your password, or if you clear your browser data. Just log in again. Your progress is not lost." },
    { q: "What is the difference between Clear Data and Delete Account?", a: "Clear Data deletes all your rounds, scores, and answers, so your Driver Readiness and AI Coach start over. Your account stays. Delete Account permanently deletes your account and everything linked to it. It cannot be undone." }
  ] },
  { cat: "Simulator", items: [
    { q: "How does the timer work?", a: "Every question has its own 20-second timer. The time does not carry over to the next question. If time runs out, the question counts as incorrect. The timer pauses while you look at earlier questions with Previous." },
    { q: "Why don't I see the correct answer right after I answer?", a: "During the round, only the button you pressed turns green (correct) or red (incorrect). The correct answers are shown in Review Answers after you finish the round, so one answer cannot help you with the next questions." },
    { q: "Can I change an answer after I choose it?", a: "No. Previous and the numbered buttons let you look at your earlier answers, but you cannot change them." },
    { q: "Why are the questions and choices in a different order every time?", a: "To keep practice fair. The 10 questions are picked at random (with more from the topics you find hard), and the choices are shuffled. The position of the correct answer is spread evenly over A, B, C, and D." },
    { q: "How is my score computed?", a: "Accuracy = correct answers ÷ number of questions × 100. Your Best Score is your highest accuracy in that simulator. Click \"How is this computed?\" on the Home, Result, or Profile screen to see every formula with your own numbers." },
    { q: "What is the Driver Readiness Level?", a: "It is based on your last 50 answers in all simulators. 85% and up is Road-Ready, 60% to 84% is Improving, and below 60% is Beginner. You need at least 10 answers to get a level." }
  ] },
  { cat: "AI features", items: [
    { q: "What is Adaptive Practice?", a: "The app looks at your recent answers and gives you more questions from the topics you missed, plus topics you have not tried yet. In the Simulator menu, a \"Focus\" tag shows the topics that need practice." },
    { q: "What is \"Explain why (AI)\" and where do I find it?", a: "It is a button in Review Answers, shown after you finish a round. Every question has one, whether your answer was right or wrong. It asks an AI model to explain the correct action in simple words." },
    { q: "Why does the app say \"Offline mode\"?", a: "The AI service could not answer right now (it is not connected, your internet is slow, or the service is busy). The app then shows a built-in explanation, and the chatbot searches the app's own Traffic Rules and Road Signs. Adaptive Practice and the AI Coach still work." },
    { q: "Can I trust the AI's answers?", a: "AI can make mistakes. Use it as a study aid and always confirm with official LTO materials and licensed instructors." }
  ] },
  { cat: "Using the app", items: [
    { q: "Do I need to install anything?", a: "No. DriveSmart PH is a website. Open https://drivesmart-ph.vercel.app in your browser, create an account, and start practicing. Installing it like an app is optional." },
    { q: "Can I use DriveSmart PH on my phone?", a: "Yes. The app adjusts to any screen size. Open the link in your phone browser on Wi-Fi or mobile data. You can also copy the link or scan the QR code in Settings > Share the app." },
    { q: "Which browsers and devices work?", a: "Any phone, tablet, or computer with a recent browser: Chrome, Edge, Firefox, Safari, or Samsung Internet. If something looks broken, update your browser and refresh the page." },
    { q: "My phone cannot open the app. What should I do?", a: "Check that you typed the link correctly (https://drivesmart-ph.vercel.app) and that you have internet or mobile data. Refresh the page, or try another browser such as Chrome or Safari. Some school or public Wi-Fi blocks websites, so try your mobile data. If the page looks old, press Ctrl + F5 on a computer or clear the browser data on a phone." },
    { q: "Can other people open the app from their own phones and places?", a: "Yes. Anyone with the link and an internet connection can open it from anywhere. Each person creates their own account, and progress is saved separately for each account." },
    { q: "Why is the first page load slow sometimes?", a: "If nobody used the app for a while, the server and the database may need a few seconds to wake up. Wait a moment, then it works normally." },
    { q: "How do I install it like an app?", a: "On Android Chrome or Edge, open the browser menu and choose \"Install app\" or \"Add to Home screen\". On iPhone Safari, tap Share, then \"Add to Home Screen\". It then opens in its own window like a normal app." },
    { q: "Can I use the app offline?", a: "Not fully. An installed app can open without internet, but you need internet to log in, play rounds, and save your progress." },
    { q: "Is the app free? Does it use a lot of mobile data?", a: "DriveSmart PH is free to use. The first visit downloads the app files (images and fonts). They are stored on your device, so later visits use much less data." },
    { q: "What information does the app save?", a: "Your first and last name, username, a hash of your password and security answer, and your rounds and answers (the choice you picked, correct or not, and seconds used). They are stored in the app's online database. See Settings > Privacy Policy." },
    { q: "Is my data safe?", a: "Your password and security answer are saved only as salted hashes, so the app cannot read them. Login is locked for 5 minutes after 5 wrong passwords. Never share your password, and do not type personal information in the chatbot." },
    { q: "Does the AI see my name or my scores?", a: "No. Only the question, your answer, the correct answer, or the message you type in the chatbot is sent to the AI service. Please do not type personal information in the chatbot." }
  ] }
];
