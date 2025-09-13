// ---------- Sample campus data (edit to match your campus) ----------
    const CAMPUS = {
      schedules: {
        'computer science': 'Mon/Wed/Fri 9:00-10:30, Tue/Thu 11:00-12:30',
        'mechanical': 'Mon/Wed 10:00-11:30, Tue/Thu 14:00-15:30'
      },
      dining: {
        main: 'Breakfast 7:30-9:30, Lunch 12:00-14:00, Dinner 18:00-20:00',
        cafe: '08:00-20:00 (snacks & coffee)'
      },
      library: {
        hours: 'Mon-Fri 8:00-22:00, Sat 9:00-17:00, Sun closed',
        renew: 'Use the library portal or visit the front desk. Up to 2 renewals if no hold.'
      },
      admin: {
        transcript: 'Apply online through the student portal; processing takes 5-7 business days.',
        idcard: 'Visit admin office with photo and fee of ₹100.'
      },
      facilities: {
        parking: 'Student parking permit available from Transport Office; daily fee ₹20, monthly ₹400.',
        sports: 'Gym 6:00-22:00; Book courts via sports portal.'
      }
    };

    // ---------- Minimal client-side 'AI' matcher ----------
    const knowledge = [
      {patterns:['schedule','class schedule','timetable','exam schedule','final exam'],action: (q)=>answerSchedule(q)},
      {patterns:['dining','cafeteria','menu','food','meal plan','lunch','dinner','breakfast'],action: ()=>answer('Dining', CAMPUS.dining)},
      {patterns:['library','books','renew','study room','library hours'],action: ()=>answer('Library', CAMPUS.library)},
      {patterns:['transcript','certificate','apply for transcript','marksheet'],action: ()=>answer('Transcript', CAMPUS.admin.transcript || CAMPUS.admin)},
      {patterns:['parking','permit','bike','car','parking permit'],action: ()=>answer('Facilities', CAMPUS.facilities)},
      {patterns:['how to','procedure','apply','fee','process'],action: ()=>answer('Administrative', CAMPUS.admin)},
      {patterns:['today','events','notices','happening'],action: ()=>answer('Today', {events: 'No campus-wide events today. Check Notices on portal.'})}
    ];

    function normalize(s){return (s||'').toLowerCase();}

    function simpleMatch(q){
      q = normalize(q);
      for(const k of knowledge){
        for(const p of k.patterns){
          if(q.includes(p)) return k.action;
        }
      }
      return null;
    }

    // ---------- UI helpers ----------
    const messagesEl = document.getElementById('messages');
    const inputEl = document.getElementById('input');
    const sendBtn = document.getElementById('sendBtn');
    const clearBtn = document.getElementById('clearBtn');
    const exportBtn = document.getElementById('exportBtn');

    function pushUser(text){
      if(!text) return;
      addBubble(text, 'user');
    }
    function pushAI(text){
      addBubble(text, 'ai');
    }
    function addBubble(text, who){
      const el = document.createElement('div');
      el.className = 'msg ' + (who === 'user' ? 'user' : 'ai');
      el.innerHTML = text.replace(/\n/g,'<br>');
      messagesEl.appendChild(el);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function showTyping(){
      const t = document.createElement('div');
      t.className = 'msg ai';
      t.id = 'typingIndicator';
      t.innerHTML = '<div class="dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>';
      messagesEl.appendChild(t);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
    function hideTyping(){
      const t = document.getElementById('typingIndicator');
      if(t) t.remove();
    }

    // ---------- Answering logic (simulated) ----------
    function answerSchedule(query){
      // try to find a department in the query
      for(const dep in CAMPUS.schedules){
        if(query.toLowerCase().includes(dep)) return answer('Schedule for '+capitalize(dep), CAMPUS.schedules[dep]);
      }
      // default
      return answer('Academic Schedules', 'Dept schedules vary. Common example: Computer Science — ' + CAMPUS.schedules['computer science']);
    }

    function answer(title, payload){
      // format payload
      let text = '';
      if(typeof payload === 'string') text = payload;
      else if(Array.isArray(payload)) text = payload.join('\n');
      else if(typeof payload === 'object'){
        text = Object.entries(payload).map(([k,v])=>`• ${capitalize(k)}: ${v}`).join('\n');
      }
      // show typing then reply
      showTyping();
      setTimeout(()=>{
        hideTyping();
        pushAI(`<strong>${escapeHtml(title)}</strong>\n\n${escapeHtml(text)}`);
      }, 600 + Math.random()*700);
    }

    // ---------- utilities ----------
    function capitalize(s){return s.charAt(0).toUpperCase()+s.slice(1)}
    function escapeHtml(unsafe){
      return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }

    // ---------- user interactions ----------
    sendBtn.addEventListener('click', ()=>{handleSend()});
    inputEl.addEventListener('keydown',(e)=>{if(e.key==='Enter' && !e.shiftKey){e.preventDefault();handleSend();}});
    clearBtn.addEventListener('click',()=>{messagesEl.innerHTML='';pushAI('Hello! I am your Campus Info assistant. Try: "Library hours" or "How to apply for transcript"');});

    document.getElementById('kbClear').addEventListener('click',()=>{document.getElementById('kbSearch').value='';});

    // quick chips
    document.querySelectorAll('.chip, .kb-item, .suggest').forEach(el=>{
      el.addEventListener('click',()=>{const q = el.dataset.q || el.textContent; inputEl.value = q; handleSend();});
    });

    // left panel search -> quick suggestion
    document.getElementById('kbSearch').addEventListener('keydown',(e)=>{if(e.key==='Enter'){const v=e.target.value; inputEl.value = v; handleSend();}});

    function handleSend(){
      const text = inputEl.value.trim();
      if(!text) return;
      pushUser(escapeHtml(text));
      inputEl.value = '';

      // find match
      const act = simpleMatch(text);
      if(act) {
        // call matched action
        try{ act(text); } catch(e){ console.error(e); genericReply(text); }
      } else {
        genericReply(text);
      }
    }

    function genericReply(text){
      showTyping();
      setTimeout(()=>{
        hideTyping();
        // a friendly fallback that offers suggestions and KB items
        pushAI(`<strong>I can help with:</strong>\n• Class schedules\n• Dining hours & menus\n• Library services & renewals\n• Facilities, parking & sports\n• Administrative procedures (transcripts, ID cards)\n\nYou asked: "${escapeHtml(text)}" — try one of the suggestions above or be more specific.`);
      }, 700 + Math.random()*900);
    }

    // export chat as text file
    exportBtn.addEventListener('click', ()=>{
      let text = Array.from(messagesEl.querySelectorAll('.msg')).map(m=>{
        const who = m.classList.contains('user') ? 'User' : 'Assistant';
        return `[${who}] ${m.textContent.replace(/\n/g,' ')}\n`;
      }).join('\n');
      const blob = new Blob([text], {type:'text/plain'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'chat-transcript.txt'; a.click(); URL.revokeObjectURL(url);
    });

    // initial welcome
    pushAI('Hello! I am your Campus Info assistant. Try: "Library hours" or "How to apply for transcript"');
