(function () {
  'use strict';
  var DEFAULT_API = 'https://pipedapi.kavin.rocks';
  var api = localStorage.getItem('retrotube-api') || DEFAULT_API;
  var history = JSON.parse(localStorage.getItem('retrotube-history') || '[]');
  var $ = function (id) { return document.getElementById(id); };
  var status = $('status');

  function setStatus(message) { status.innerHTML = message || ''; }
  function show(id) {
    var views = ['home-view', 'results-view', 'watch-view'];
    for (var i = 0; i < views.length; i++) $(views[i]).className = views[i] === id ? 'view' : 'view hidden';
  }
  function request(path, done) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', api + path, true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      if (xhr.status >= 200 && xhr.status < 300) { try { done(null, JSON.parse(xhr.responseText)); } catch (e) { done(e); } }
      else done(new Error('Request failed (' + xhr.status + ')'));
    };
    xhr.onerror = function () { done(new Error('Network error')); };
    xhr.send();
  }
  function safe(text) { return String(text || '').replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function card(video) {
    var el = document.createElement('article');
    el.className = 'card'; el.tabIndex = 0;
    el.innerHTML = '<img class="thumb" src="' + safe(video.thumbnail) + '" alt=""><div class="card-body"><div class="card-title">' + safe(video.title) + '</div><div class="muted">' + safe(video.uploaderName || '') + (video.duration ? ' · ' + Math.round(video.duration / 60) + ' min' : '') + '</div></div>';
    el.onclick = function () { play(video); };
    el.onkeydown = function (e) { if (e.keyCode === 13 || e.keyCode === 32) { e.preventDefault(); play(video); } };
    return el;
  }
  function render(target, videos) { var grid = $(target); grid.innerHTML = ''; if (!videos || !videos.length) { grid.innerHTML = '<p class="muted">No videos found.</p>'; return; } for (var i = 0; i < videos.length; i++) grid.appendChild(card(videos[i])); }
  function loadPopular() { setStatus('Loading popular videos…'); request('/trending', function (err, data) { if (err) { setStatus('Could not reach the API. Open Settings to choose another instance.'); return; } render('popular-grid', data); setStatus(''); }); }
  function search(query) { show('results-view'); $('results-title').innerHTML = 'Results for “' + safe(query) + '”'; setStatus('Searching…'); request('/search?q=' + encodeURIComponent(query) + '&filter=videos', function (err, data) { if (err) { setStatus('Search failed. Check the API URL in Settings.'); return; } render('results-grid', data.items || data); setStatus(''); }); }
  function play(video) {
    show('watch-view'); $('watch-title').innerHTML = safe(video.title); $('watch-meta').innerHTML = safe(video.uploaderName || ''); setStatus('Loading video…');
    request('/streams/' + encodeURIComponent(video.url ? video.url.split('v=')[1] : video.id), function (err, data) {
      if (err || !data.videoStreams || !data.videoStreams.length) { setStatus('This video could not be played by the selected API.'); return; }
      var streams = data.videoStreams.filter(function (s) { return s.videoOnly === false && s.format === 'WEBM' || s.videoOnly === false && s.format === 'MPEG_4'; });
      var stream = streams[0] || data.videoStreams[0]; $('player').src = stream.url; $('player').play(); setStatus('');
      history = history.filter(function (x) { return x.id !== video.id; }); history.unshift(video); history = history.slice(0, 20); localStorage.setItem('retrotube-history', JSON.stringify(history));
    });
  }
  $('search-form').onsubmit = function (e) { e.preventDefault(); var q = $('search-input').value.replace(/^\s+|\s+$/g, ''); if (q) search(q); };
  $('back-button').onclick = function () { $('player').pause(); show('home-view'); };
  $('settings-button').onclick = function () { $('api-input').value = api; $('settings-dialog').showModal(); };
  $('cancel-settings').onclick = function () { $('settings-dialog').close(); };
  $('settings-form').onsubmit = function () { api = $('api-input').value.replace(/\/$/, ''); localStorage.setItem('retrotube-api', api); $('settings-dialog').close(); loadPopular(); };
  loadPopular();
}());
