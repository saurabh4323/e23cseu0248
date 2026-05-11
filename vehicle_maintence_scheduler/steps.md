# Vehicle Scheduler

This part handles the vehicle maintenance logic.

* **scheduler.ts**: I wrote a knapsack algorithm here. It looks at all the vehicles and picks the best ones to fix based on how much time the mechanic has. 
* It fetches real data from the depots and vehicles API.
* **server.ts**: This is the API server. You can call the `POST /api/schedule` endpoint to fetch the optimized list .
* It uses the logging middleware to track every step.
