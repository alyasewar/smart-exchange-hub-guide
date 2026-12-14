# Smart Exchange Hub: the definitive guide

A study and presentation guide for the Smart Exchange Hub capstone (Higher Colleges of Technology, CIS 4923, with City Exchange). It covers the talk slide by slide, the live demo as short clips, the poster, how the system works, the code, the repo and the questions.

- `index.html` is the guide: one scrolling page in English and Arabic.
- `present.html` is presenter mode: a full-screen walk through the talk, one line at a time, with notes.

Everything in the hub is synthetic: every name, ID, company and document. Photos of the real branch on slide 4 are blurred, student ID numbers are removed from slide 1, and the feedback email is cropped above the sender's signature.

It is a static site with no build step and no tracking. To run it locally:

```
npx http-server -p 8080
```

Then open http://localhost:8080. Use a server that supports range requests, so the demo clips can seek.
