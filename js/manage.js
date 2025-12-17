// 歌曲管理：增删改查 + localStorage 持久化

// 定义本地存储的键名
var STORAGE_KEY = 'my_music_list';

// 默认歌曲列表（与 audio.js 中保持同步），src 指向项目中的 mp3 文件
var defaultSongs = [
    { name: '恭喜发财', artist: '刘德华', src: './mp3/恭喜发财.mp3' },
    { name: 'Yesterday', artist: '25216950622', src: './mp3/music1.mp3' },
    { name: '江南烟雨色', artist: '25专升本计科6班', src: './mp3/music2.mp3' },
    { name: 'Vision pt.II', artist: '好好学习！', src: './mp3/music3.mp3' }
];

// 加载歌曲列表：优先从 localStorage，没数据就用默认
function loadSongs() {
    var text = localStorage.getItem(STORAGE_KEY);
    if (!text) {
        return defaultSongs.slice();
    }
    try {
        var arr = JSON.parse(text);
        if (Array.isArray(arr) && arr.length > 0) {
            return arr;
        }
        return defaultSongs.slice();
    } catch (e) {
        return defaultSongs.slice();
    }
}

// 将歌曲列表保存到 localStorage
function saveSongs(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// 初始化歌曲列表数据
var songs = loadSongs();

// 获取页面元素
var tbody = document.getElementById('song-tbody');
var addForm = document.getElementById('add-form');
var nameInput = document.getElementById('song-name');
var artistInput = document.getElementById('song-artist');
var addError = document.getElementById('add-error');
var fileInput = document.getElementById('song-file');

/**
 * 渲染歌曲表格
 * 功能包括：显示歌曲列表、提供编辑功能、提供删除功能
 */
function renderTable() {
    tbody.innerHTML = '';
    songs.forEach(function (song, index) {
        var tr = document.createElement('tr');

        // 序号列
        var tdIndex = document.createElement('td');
        tdIndex.textContent = index + 1;
        tr.appendChild(tdIndex);

        // 歌曲名列（可编辑）
        var tdName = document.createElement('td');
        var inputName = document.createElement('input');
        inputName.className = 'edit-input';
        inputName.value = song.name;
        // 监听歌曲名变化事件，更新数据并重新渲染
        inputName.addEventListener('change', function () {
            songs[index].name = inputName.value.trim() || songs[index].name;
            saveSongs(songs);
            renderTable();
        });
        tdName.appendChild(inputName);
        tr.appendChild(tdName);

        // 歌手列（可编辑）
        var tdArtist = document.createElement('td');
        var inputArtist = document.createElement('input');
        inputArtist.className = 'edit-input';
        inputArtist.value = song.artist;
        // 监听歌手名变化事件，更新数据并重新渲染
        inputArtist.addEventListener('change', function () {
            songs[index].artist = inputArtist.value.trim() || songs[index].artist;
            saveSongs(songs);
            renderTable();
        });
        tdArtist.appendChild(inputArtist);
        tr.appendChild(tdArtist);

        // 操作列（删除按钮）
        var tdActions = document.createElement('td');
        var btnDelete = document.createElement('button');
        btnDelete.textContent = '删除';
        btnDelete.className = 'btn btn-danger';
        // 添加删除确认和执行逻辑
        btnDelete.addEventListener('click', function () {
            if (confirm('确定要删除这首歌吗？')) {
                songs.splice(index, 1);
                saveSongs(songs);
                renderTable();
            }
        });
        tdActions.appendChild(btnDelete);
        tdActions.className = 'action-buttons';
        tr.appendChild(tdActions);

        tbody.appendChild(tr);
    });
}

// 添加歌曲表单提交处理
if (addForm) {
    addForm.addEventListener('submit', function (e) {
        e.preventDefault();
        // 获取表单输入值
        var name = (nameInput.value || '').trim();
        var artist = (artistInput.value || '').trim();
        var file = fileInput && fileInput.files ? fileInput.files[0] : null;

        // 表单验证
        if (!name || !artist) {
            addError.textContent = '歌曲名和歌手不能为空';
            return;
        }
        if (!file) {
            addError.textContent = '请选择要上传的 MP3 文件';
            return;
        }
        if (file.type && !file.type.match(/^audio\//)) {
            addError.textContent = '请选择正确的音频文件（mp3）';
            return;
        }

        // 显示加载状态
        addError.textContent = '正在读取文件，请稍候...';

        // 使用 FileReader 读取文件内容
        var reader = new FileReader();
        // 文件读取成功的回调
        reader.onload = function (event) {
            var src = event.target.result; // dataURL
            songs.push({ name: name, artist: artist, src: src });
            saveSongs(songs);
            // 清空表单
            nameInput.value = '';
            artistInput.value = '';
            if (fileInput) {
                fileInput.value = '';
            }
            addError.textContent = '添加成功！';
            renderTable();
        };
        // 文件读取失败的回调
        reader.onerror = function () {
            addError.textContent = '读取文件失败，请重试或更换文件';
        };
        // 以 DataURL 格式读取文件
        reader.readAsDataURL(file);
    });
}

// 初始渲染表格
renderTable();