// 简单前端登录校验
// 正确用户名和密码
var CORRECT_USERNAME = 'ckf';
var CORRECT_PASSWORD = '123456';

var form = document.getElementById('login-form');
var usernameInput = document.getElementById('username');
var passwordInput = document.getElementById('password');
var errorMsg = document.getElementById('error-msg');

if (form) {
    form.addEventListener('submit', function (e) {
        e.preventDefault();

        var username = (usernameInput.value || '').trim();
        var password = passwordInput.value || '';

        if (!username || !password) {
            errorMsg.textContent = '用户名和密码不能为空';
            return;
        }

        if (username === CORRECT_USERNAME && password === CORRECT_PASSWORD) {
            errorMsg.textContent = '';
            // 登录成功，跳转到音乐播放器页面
            window.location.href = 'music.html';
        } else {
            errorMsg.textContent = '用户名或密码错误，请重试';
        }
    });
}


