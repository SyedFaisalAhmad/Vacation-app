VACANT APP — OFFLINE (LOCAL SERVER) VERSION
=============================================

This is a separate, offline copy of the system. It runs entirely on your own
computer using a small local server — no internet is required for your data
to be saved, and nothing is sent to Claude or anywhere online.

WHAT YOU NEED (ONE-TIME SETUP)
-------------------------------
1. Install Node.js on this computer (only needs to be done once):
   https://nodejs.org  → download the "LTS" version → install it normally
   (Just click Next/Next/Finish — default options are fine.)

FOLDER CONTENTS
----------------
vacant-app/
  server.js           <- the local server (just a plain file, nothing to install)
  public/
    vacant-app.html    <- the app itself
  data/
    store.json          <- created automatically the first time you run it;
                          THIS FILE IS YOUR DATABASE — back it up / copy it
                          if you want to move your data to another computer

HOW TO RUN IT (EVERY TIME)
----------------------------
1. Open the "vacant-app" folder.
2. Open a Command Prompt / Terminal INSIDE this folder:
   - Windows: open the folder in File Explorer, click the address bar,
     type "cmd" and press Enter.
   - Mac: right-click the folder → "New Terminal at Folder"
     (or open Terminal and type: cd, drag the folder in, press Enter)
3. Type this and press Enter:
       node server.js
4. You should see a message saying the server is running.
5. Open your browser and go to:
       http://localhost:5000
6. Use the app normally — everything you type is saved into data/store.json
   on this computer.
7. When you're done, go back to the black window and press Ctrl+C to stop
   the server (or just close the window).

IMPORTANT NOTES
-----------------
- Keep the black Command Prompt / Terminal window OPEN while you use the
  app — closing it stops the server and the page will stop working until
  you run "node server.js" again.
- Your data lives ONLY on this computer, in data/store.json. It does not
  sync with the online (Claude) version — they are two separate,
  independent copies. Adding a teacher in one does not add it to the other.
- To back up your data: copy the data/store.json file somewhere safe.
- To move this app to another computer: copy the whole "vacant-app" folder
  (including data/store.json if you want to keep your existing records).

MAKE EXCEL & PDF WORK FULLY OFFLINE TOO (ONE-TIME, 3 FILES)
---------------------------------------------------------------
The app already looks for these 3 files on THIS computer (in the
public/lib folder) instead of the internet. You just need to download
them once — after that, Excel and PDF work with zero internet, forever.

Download these 3 links (right-click each → "Save Link As...", or open the
link and use your browser's Save/Download button) and save them with
EXACTLY these file names, into the "public/lib" folder inside vacant-app:

1) https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js
   → save as: xlsx.full.min.js

2) https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js
   → save as: jspdf.umd.min.js

3) https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js
   → save as: jspdf.plugin.autotable.min.js

When you're done, the folder should look like this:

vacant-app/
  public/
    lib/
      xlsx.full.min.js
      jspdf.umd.min.js
      jspdf.plugin.autotable.min.js
    vacant-app.html
  server.js
  data/
  README.txt

TIP: if a saved file's name comes out different (like "xlsx.full.min(1).js"
or "download.js"), just rename it to match exactly what's listed above —
the file name has to match exactly, or the app won't find it.

After the 3 files are in place, restart the server (stop it with Ctrl+C,
then run "node server.js" again) and reload the page in your browser.
Excel Import/Export and PDF download will now work with no internet at
all, exactly like the rest of the app.

WHAT WORKS WITHOUT DOING THIS STEP
-------------------------------------
Even before you add these 3 files, everything else already works fully
offline: adding teachers, building the time table, recording leaves,
assigning substitutes, and viewing reports on screen. Only the Excel
Import/Export and PDF download buttons need this one-time step.
