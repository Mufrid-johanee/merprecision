<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('reminders:send-appointments')->everyFiveMinutes();
