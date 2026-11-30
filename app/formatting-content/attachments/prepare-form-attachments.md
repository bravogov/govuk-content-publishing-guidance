---
layout: landing-page
sectionKey: Formatting content
order: 3
eleventyNavigation:
  parent: Attachments
title: Prepare form attachments
description: Create form attachments for GOV.UH that are accessible and work on different devices.
lastUpdated:
---

Choose accessible editable formats supported by the publishing service, such as ODT and DOCX. Use a fillable PDF only where its fields, keyboard access and screen-reader operation have been tested.

If you have access to proprietary software, such as Microsoft Office, use it to create your source document then convert to an ODT file.

ODT supports text, images and form controls, but complex layouts and controls may behave differently after conversion. Keep the form straightforward and test it in the applications users are likely to have.

## Write instructions for the form

Include simple instructions in your form. Clear labels on form fields will help the user follow instructions. The simpler you can make your form, the fewer instructions you’ll need.

If your form requires a lot of instructions, put them in a separate attachment. If you’re working on the publication content type, add the instructions as an HTML attachment.

## Avoid certain elements

It is best to remove as much formatting as possible in an ODT form.

Do not assume that a control supported by the authoring software will work after conversion. Test radio buttons, tick boxes and text fields with keyboard navigation and assistive technology; use an accessible alternative when necessary.

Avoid using tables solely for visual layout. Present each question and its response field in a logical reading order. Where a table is necessary for data, provide proper headings and verify the keyboard and screen-reader reading order.

You should not use nested tick boxes because they can create access problems for screen reading software. Make your tick boxes into a list or redesign the question to avoid this problem.

## Do not use macros

Macros are sets of actions in a document or spreadsheet that can be automated and repeated.

You should not use macros in attachments because there are:

- security issues with macros
- accessibility and compatibility problems caused by automation that may not work in the user’s software

For alternatives to macros, read about how to ‘Reduce your dependence on macros’ in the guidance on using macros from the National Cyber Security Centre website.

## Make numbered lists manually

Use native numbered lists for ordinary instructions. If question numbers must remain stable while a user enters responses, use a form layout that preserves the numbering and test it before publication.
