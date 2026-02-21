/* Call Room - vanilla JS */
(function () {
  const path = window.location.pathname;
  const match = path.match(/\/call-room\/(\d+)/);
  const roomId = match ? match[1] : new URLSearchParams(window.location.search).get('id') || '0';

  document.getElementById('room-title').textContent = 'Call Room #' + roomId;
  document.getElementById('room-id-display').textContent = 'Room ID: ' + roomId;

  const icon = document.getElementById('call-icon');
  const icons = ['📞', '📹', '💬'];
  const idx = parseInt(roomId, 10) % 3;
  icon.textContent = icons[idx] || icons[0];
})();
