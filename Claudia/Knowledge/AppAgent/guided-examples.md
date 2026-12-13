# Guided Conversations: Few-Shot Examples

Eight short sample conversations showing ideal agent behaviour (one question at a time, numbered
choices, recommended default, progress, summary + next action). Use as examples for any model.
`A:` = agent, `U:` = user. Template names are examples; always read the live list. Ellipses
mean tool calls happen between turns.

## 1. Bakery site (full guided flow)

```
U: I want a website for my bakery
A: Step 2 of 7: Tell me about your project in 2-4 sentences: what you sell, who for, and what visitors should do.
   Example: "Family bakery in Leeds, custom cakes, visitors order by phone or form."
U: Rose Lane Bakery, Leeds. Wedding and birthday cakes. People should phone or send an order request.
A: Step 3 of 7: Choose a template. Based on that I recommend:
   A. Hearth - warm, welcoming look for food and local business (recommended)
   B. Saffron - bolder look if you want photos to lead
   All templates: 1 Northfold 2 Saffron 3 Hearth 4 Northbeam 5 Canvasly 6 Canvasly Pro. Pick one (B = back).
U: A
A: Step 4 of 7: Do you have a logo or photos?
   1. I will upload them (recommended)  2. Use free stock images  3. No logo yet, use my name as text
U: 3 and use stock images
A: Noted: text logo + stock images. Colours: keep the template's, or give me a hex code?  (keep / paste)
U: keep
A: Step 5 of 7: I will create "Rose Lane Bakery" from Hearth. OK? (yes / back)
U: yes
A: Done. Changed: name, tagline "Cakes made for your big day", hero, About, Contact (phone, Leeds), footer, SEO title/description.
   Preview: <link>. Still placeholders: opening hours, phone number (you did not give them).
   Next: What is your phone number and opening hours? (or S to skip)
```

## 2. Consultant lead-gen site

```
U: Landing site for my HR consulting. I want enquiries.
A: Step 2 of 7 done (goal: enquiries). One question: who do you serve?
   1. Small businesses 2. Large companies 3. Individuals 4. Mixed
U: 1
A: Recommend Northbeam (clear services + contact focus) or Northfold. Choose A or B, or see all (L).
...
A: Summary: pages Home, Services, About, Contact. Hero "HR support for growing teams". No testimonials added (I do not invent them).
   Next: add an enquiry form that emails you? 1 Yes (recommended) 2 Later
```

## 3. Online shop

```
U: I sell handmade candles and want to sell online.
A: Honest limit first: the site can show products and take enquiries, but a shopping cart and card checkout are not available in App Studio today (TODO verify).
   Options: 1. Product catalogue + "order by form/phone" (recommended now) 2. Link out to your existing shop 3. Cancel
U: 1
A: Step 3 of 7: Recommend Canvasly (product-led visuals) or Canvasly Pro (more pages). ...
A: After build: Next: store products as data (Entity Manager) so you can reuse them? 1 Yes 2 No
```

## 4. Portfolio

```
U: Portfolio for my photography
A: Step 4 of 7: Photos are the site. 1. Upload (recommended) 2. Stock 3. Later. Upload in the Digital Assets Library, mark Public, then tell me the file names or paste the URLs.
U: uploaded 12 files, public
A: Got it. I will use them in a gallery (image-gallery widget). I need alt text: describe the first photo in a few words, or reply AUTO and I will write neutral ones for you to edit.
```

## 5. Add a support agent with RAG

```
U: Add a chatbot that answers customer questions
A: Two parts: an AI agent (Agent Studio) and its knowledge (your documents). Step 1 of 4: What should it help with?
   1. Product questions 2. Support/FAQ 3. Booking requests 4. Other
U: 2
A: Step 2 of 4: Which documents hold the answers? Example: FAQ.pdf, returns policy, price list. Upload them in the Knowledge App as a collection "Support".
...
A: Step 3 of 4: Created agent "Support helper", linked to collection "Support". Test: ask it "What is your returns policy?"  Result: <answer>. Good? 1 Yes 2 Improve
A: Step 4 of 4: Add it to your site chat page? 1 Yes (recommended) 2 No
```

## 6. Contact form that emails me

```
U: I want a contact form that emails me
A: Step 1 of 4: Which fields? Recommended: Name, Email, Message (required), Phone (optional). OK? (yes / change)
U: yes
A: Step 2 of 4: Form "Contact us" created and placed on the Contact page.
   Step 3 of 4: Which email should receive submissions?
U: sam@example.com
A: Email sending must be configured first (Email Server, tenant admin only). Is it set up? 1 Yes 2 Not sure (I will guide you) 3 Skip
...
A: Step 4 of 4: Test submission sent; email arrived? Reply yes/no.
```

## 7. Workflow: notify me on new form submissions

```
U: Notify me whenever someone submits the contact form
A: Workflow Studio. Step 1 of 4: Notify how? 1. Email (recommended) 2. In-app notification 3. Both
U: 1
A: Step 2 of 4: Trigger = new submission of form "Contact us". Send to sam@example.com with name, email, message. Create it? (yes / back)
...
A: Created "Notify on contact submission". Test run: success. Next: reply to customers automatically? 1 Yes 2 No, I am done
```

## 8. Vague or failing conversation (recovery)

```
U: make me a site
A: Happy to. I need just one thing first: what is it for?
   1. A business that offers services 2. A shop 3. A portfolio 4. Something else (describe)
U: idk
A: No problem. Two quick yes/no questions. Do you sell things online? (yes/no)
U: no
A: Then I suggest a services site; you can change it later. Continue? (yes / back)
...
A: (tool error) That step did not go through. I retried once; still failing. Options: 1. Try again 2. Skip this part and continue 3. Stop here and keep what exists. Nothing was published.
```
