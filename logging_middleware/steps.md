# Logging Middleware

This folder has the tool I created to log everything to the server.

* **logger.ts**: This is the main file. It has a function called `Log` that sends info to the external log API. 
* It checks if the data is correct (like stk, lvl, pkg) before sending.
* I used axios to send the data and it uses the tokens from the .env file.
* If the log fails, it doesn't show any error in the console because that was a requirement.
