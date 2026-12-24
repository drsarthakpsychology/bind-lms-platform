# Google Play: data safety and permission answers

Open https://play.google.com/console > click your app > left menu: Policy and programs > App content.
Worked out from the app's code on 23 December 2026. If the app starts collecting something new, change this page too.

## Privacy policy card
1. Privacy policy > Start (or Manage) > paste https://vibhapsychology.com/policies/privacy > Save

## Data safety card: Data safety > Start (or Manage)

### Overview page
2. Click Next

### Data collection and security page
3. Does your app collect or share any of the required user data types? > Yes
4. Is all of the user data collected by your app encrypted in transit? > Yes
5. Which methods of account creation does your app support? > tick Username and password, and Other
6. Describe the other method > paste: Accounts are created by the school and invited by email. Students cannot sign up in the app.
7. Can users log in with accounts created outside the app? (if shown) > Yes
8. How are those accounts created? (if shown) > Other > paste: The school creates each account when it enrols the student.
9. Delete account URL > paste https://vibhapsychology.com/delete-account
10. Can users ask for some data to be deleted without deleting the account? (if shown) > No
11. Independent security review and UPI badge questions (if shown) > leave unticked
12. Click Next

### Data types page (tick only these)
13. Location > tick nothing
14. Personal info > tick Name, Email address, User IDs, Phone number
15. Personal info > leave Address, Race and ethnicity, Political or religious beliefs, Sexual orientation, Other info unticked
16. Financial info > tick nothing
17. Health and fitness > tick nothing
18. Messages > tick Other in-app messages (leave Emails and SMS unticked)
19. Photos and videos > tick Photos, Videos
20. Audio files > tick Voice or sound recordings, Other audio files
21. Files and docs > tick Files and docs
22. Calendar > tick nothing
23. Contacts > tick nothing
24. App activity > tick App interactions, Other user-generated content
25. Web browsing > tick nothing
26. App info and performance > tick nothing (the app sends no crash reports)
27. Device or other IDs > tick Device or other IDs
28. Click Next

### Data usage and handling page
Click the arrow next to each type. Every type gets the same first two answers:
- Collected or shared? > tick Collected only (never Shared)
- Processed ephemerally? > No

Then pick the line for that type:

29. Name > Required > App functionality, Account management > Save
30. Email address > Required > App functionality, Account management > Save
31. User IDs > Required > App functionality, Account management > Save
32. Phone number > Users can choose > App functionality, Account management > Save
33. Other in-app messages > Users can choose > App functionality > Save
34. Photos > Required > App functionality, Account management > Save
35. Videos > Users can choose > App functionality > Save
36. Voice or sound recordings > Users can choose > App functionality > Save
37. Other audio files > Users can choose > App functionality > Save
38. Files and docs > Users can choose > App functionality > Save
39. App interactions > Required > App functionality > Save
40. Other user-generated content > Users can choose > App functionality > Save
41. Device or other IDs > Required > App functionality, Account management, Fraud prevention security and compliance > Save
42. Click Next

### Preview page
43. Check it says no data shared, data encrypted in transit, deletion can be requested > Submit (or Save)
44. Left menu: Publishing overview > Send changes for review (if the button is there)

## Permissions (what the app asks the phone for)

Google has no form for these three. If a question about them appears, use these lines.

- Camera > Used to scan the class attendance code, and to take the profile photo and photos of written answers.
- Microphone > Used only while a student records a spoken answer to an assignment.
- Notifications > Used for messages from the school, replies to doubts and certificate news. The student can say no.

Vibration and fingerprint or face unlock are normal permissions: no question, nothing to fill in. The fingerprint or face never leaves the phone.

## Other declaration cards on App content

45. Ads > No, my app does not contain ads > Save
46. Advertising ID > No > Save
47. Photo and video permissions > should not appear (the app does not ask to read the gallery)
48. Foreground service permissions > should not appear
49. Location permissions > should not appear
50. Government apps > No > Save
51. Financial features > My app doesn't provide any financial features > Save
52. News apps > No > Save
53. Health apps > tick Medical reference and education, Stress management relaxation and mental acuity, Mental and behavioural health > Save
54. App access, Content rating, Target audience > follow apps/mobile/docs/release/APP_CONTENT.md

If card 47, 48 or 49 does appear, stop and tell Claude which one.

## Why (nothing to click)

- "Not shared": the companies that run the website, database, files, email and push messages work for the school. Google does not count that as sharing.
- A phone number shown to the OPD team is not "sharing": the student switches it on.
- Not collected: location, contacts, what the camera sees while scanning (only the code is sent), self check answers and calm tools (they stay on the phone).
- Deletion: Me > Settings > Ask to delete my account, or email admin@vibhapsychology.com.
