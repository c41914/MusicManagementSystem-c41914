var body = document.body;
// 播放按钮
var playPause = document.getElementsByClassName('playPause')[0];
var audio = document.getElementById('audioTag');
var recordImg = document.getElementById('record-img');
// 上一首下一首
var beforeMusic = document.getElementsByClassName('beforeMusic')[0];
var nextMusic = document.getElementsByClassName('nextMusic')[0];
// 歌曲信息
var musicTitle = document.getElementsByClassName('music-title')[0];
var authorName = document.getElementsByClassName('author-container')[0];
// 播放时间
var playedTime = document.getElementsByClassName('played-time')[0];
var totalTime = document.getElementsByClassName('audio-time')[0];

var progressPlay = document.getElementsByClassName('progress-play')[0];
var progress = document.getElementsByClassName('progress')[0];
// 播放模式
var playMode = document.getElementsByClassName('playMode')[0];
// 酰量
var volume = document.getElementsByClassName('volume')[0];
var volumeTogger = document.getElementById('volume-togger');

var speed = document.getElementById('speed');

var closeContainer = document.getElementsByClassName('close-container')[0];
var listContainer = document.getElementsByClassName('list-container')[0];
var listIcon = document.getElementById('list');
var mvIcon = document.getElementById('MV');
var mvOverlay = document.getElementById('mv-overlay');
var mvPlayer = document.getElementById('mv-player');
var mvBackBtn = document.getElementById('mv-back');

var musicList = document.getElementsByClassName('musicLists')[0];

// 本地存储 key，与 manage.js 保持一致
var STORAGE_KEY = 'my_music_list';

// 默认歌曲（与 manage.js 中的 defaultSongs 保持一致）
var defaultSongs = [
    { name: '恭喜发财', artist: '刘德华', src: './mp3/恭喜发财.mp3' },
    { name: 'Yesterday', artist: '25216950622', src: './mp3/music1.mp3' },
    { name: '江南烟雨色', artist: '25专升本计科6班', src: './mp3/music2.mp3' },
    { name: 'Vision pt.II', artist: '好好学习！', src: './mp3/music3.mp3' }
];

// 默认 MV 路径（按索引对应，形如 ./mp4/video0.mp4）
var defaultMvs = [
    './mp4/video0.mp4',
    './mp4/video1.mp4',
    './mp4/video2.mp4',
    './mp4/video3.mp4'
];

/**
 * 从 localStorage 加载歌曲列表
 *
 * 该函数负责从浏览器的 localStorage 中读取用户自定义的歌曲列表，
 * 如果不存在则返回默认歌曲列表。同时处理各种异常情况并保证
 * 返回的数据结构正确。
 *
 * @returns {Array} 歌曲对象数组，每个对象包含 name, artist 和 src 属性
 */
function loadSongs() {
    // 从 localStorage 中获取存储的歌曲列表字符串
    var text = localStorage.getItem(STORAGE_KEY);

    // 如果没有找到存储的数据，则返回默认歌曲列表的副本
    if (!text) {
        return defaultSongs.slice();
    }

    try {
        // 尝试将存储的字符串解析为 JavaScript 对象
        var arr = JSON.parse(text);

        // 检查解析结果是否为有效数组且不为空
        if (!Array.isArray(arr) || arr.length === 0) {
            return defaultSongs.slice();
        }

        // 处理数组中的每一项，确保每首歌都有正确的 src 属性
        return arr.map(function (item, index) {
            // 兼容旧数据结构：如果歌曲对象没有 src 属性，
            // 则使用默认歌曲列表中对应位置的 src 属性
            if (!item.src && index < defaultSongs.length) {
                item.src = defaultSongs[index].src;
            }
            return item;
        });
    } catch (e) {
        // 如果解析过程中出现错误（如 JSON 格式错误），
        // 则返回默认歌曲列表的副本
        return defaultSongs.slice();
    }
}

// 歌曲对象列表
var songs = loadSongs();

// 当前播放歌曲的索引
var musicId = 0;

/**
 * 初始化音乐播放器
 * 设置当前歌曲的信息，包括音频源、封面图片、背景等
 */
function initMusic() {
    // 检查歌曲列表是否为空
    if (!songs.length) {
        return;
    }
    // 防止越界
    if (musicId < 0) musicId = 0;
    if (musicId > songs.length - 1) musicId = songs.length - 1;

    // 获取当前歌曲信息
    var current = songs[musicId];
    // 设置音频源，默认为第一个音频文件
    var src = current.src || './mp3/music0.mp3';

    audio.src = src;
    audio.load();
    recordImg.classList.remove('retate-play');
    // 当音乐原数据完成加载时触发函数
    audio.onloadedmetadata = function () {
        // 背景和唱片图片还是复用现有的 4 张图，按索引循环
        var imgIndex = musicId % 4;
        recordImg.style.backgroundImage = `url('img/record${imgIndex}.jpg')`;
        musicTitle.innerText = current.name;
        authorName.innerText = current.artist;
        body.style.backgroundImage = `url('img/bg${imgIndex}.png')`;
        refreshRotate();
        totalTime.innerText = formatTime(audio.duration);
        audio.currentTime = 0;
    }
}
initMusic();

/**
 * 初始化并播放音乐
 * 调用初始化函数并开始播放音乐
 */
function initAndPlay() {
    initMusic();
    audio.play();
    rotateRecord();
    playPause.classList.remove('icon-play');
    playPause.classList.add('icon-pause');

}

// 点击播放按钮
playPause.addEventListener('click', function () {
    if (audio.paused) {
        // 音频处于暂停状态，点击后开始播放
        audio.play();
        rotateRecord();
        playPause.classList.remove('icon-play');
        playPause.classList.add('icon-pause');
    } else {
        // 音频正在播放，点击后暂停播放
        audio.pause();
        rotateRecordStop();
        playPause.classList.remove('icon-pause');
        playPause.classList.add('icon-play');
    }
})

/**
 * 开始旋转唱片动画
 */
function rotateRecord() {
    recordImg.style.animationPlayState = 'running';
}

/**
 * 停止旋转唱片动画
 */
function rotateRecordStop() {
    recordImg.style.animationPlayState = 'paused';
}

/**
 * 重新开始旋转动画
 */
function refreshRotate() {
    recordImg.classList.add('rotate-play');
}

// 根据播放模式切换到下一首
function playNext() {
    if (modeId == 1) {
        // 顺序播放：播放完就停止（不自动下一首，但手动点击可以）
        musicId++;
        if (musicId > songs.length - 1) {
            musicId = 0;
        }
    } else if (modeId == 2) {
        // 列表循环：顺序播放，到最后一首后回到第一首
        musicId = (musicId + 1) % songs.length;
    } else if (modeId == 3) {
        // 随机播放：随机选择一首，确保不重复当前这首
        var oldId = musicId;
        while (oldId == musicId) {
            musicId = Math.floor(Math.random() * songs.length);
        }
    }
    initAndPlay();
}

// 根据播放模式切换到上一首
function playPrevious() {
    if (modeId == 1) {
        // 顺序播放
        musicId--;
        if (musicId < 0) {
            musicId = songs.length - 1;
        }
    } else if (modeId == 2) {
        // 列表循环：倒序播放，到第一首后回到最后一首
        musicId = (musicId - 1 + songs.length) % songs.length;
    } else if (modeId == 3) {
        // 随机播放：随机选择一首，确保不重复当前这首
        var oldId = musicId;
        while (oldId == musicId) {
            musicId = Math.floor(Math.random() * songs.length);
        }
    }
    initAndPlay();
}

// 下一首
nextMusic.addEventListener('click', function () {
    playNext();
})

// 上一首
beforeMusic.addEventListener('click', function () {
    playPrevious();
})

/**
 * 格式化时间显示
 * @param {number} time - 时间秒数
 * @returns {string} 格式化后的时间字符串 (mm:ss 或 hh:mm:ss)
 */
function formatTime(time) {
    var hour = parseInt(time / 3600);
    var minute = parseInt((time % 3600) / 60);
    var second = parseInt(time % 60);
    if (hour > 0) {
        return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:${second.toString().padStart(2, '0')}`;
    } else {
        return `${minute.toString().padStart(2, '0')}:${second.toString().padStart(2, '0')}`;
    }
}

// 监听音频播放进度更新事件
audio.addEventListener('timeupdate', updateProgress);

/**
 * 更新播放进度条和时间显示
 */
function updateProgress() {
    // 拖动时不自动更新进度条，避免冲突
    if (isDraggingProgress) return;
    playedTime.innerText = formatTime(audio.currentTime);
    // 检查音频是否播放完毕
    if (audio.currentTime >= audio.duration) {
        audio.pause();
    }
    // 更新进度条宽度
    if (audio.duration) {
        var value = (audio.currentTime / audio.duration) * 100;
        progressPlay.style.width = value + '%';
    }
}

// 进度条拖动/点击跳转相关变量和事件监听
var isDraggingProgress = false;

// 点击进度条跳转到指定位置
progress.addEventListener('click', function (e) {
    if (!audio.duration || isDraggingProgress) return;
    seekToClientX(e.clientX);
});

// 鼠标按下开始拖动进度条
progress.addEventListener('mousedown', function (e) {
    if (!audio.duration) return;
    e.preventDefault(); // 防止选中文本
    isDraggingProgress = true;
    progress.classList.add('dragging'); // 添加拖动样式类
    seekToClientX(e.clientX);
    document.addEventListener('mousemove', handleProgressDrag);
    document.addEventListener('mouseup', endProgressDrag);
});

/**
 * 处理进度条拖动过程中的位置更新
 * @param {Event} e - 鼠标移动事件
 */
function handleProgressDrag(e) {
    if (!isDraggingProgress || !audio.duration) return;
    e.preventDefault();
    seekToClientX(e.clientX);
}

/**
 * 结束进度条拖动操作
 * @param {Event} e - 鼠标释放事件
 */
function endProgressDrag(e) {
    if (!isDraggingProgress) return;
    isDraggingProgress = false;
    progress.classList.remove('dragging'); // 移除拖动样式类
    document.removeEventListener('mousemove', handleProgressDrag);
    document.removeEventListener('mouseup', endProgressDrag);
    // 拖动结束后，立即更新一次进度显示
    if (audio.duration) {
        var value = (audio.currentTime / audio.duration) * 100;
        progressPlay.style.width = value + '%';
        playedTime.innerText = formatTime(audio.currentTime);
    }
}

/**
 * 根据鼠标位置计算并跳转到对应的播放时间
 * @param {number} clientX - 鼠标在页面中的X坐标
 */
function seekToClientX(clientX) {
    const rect = progress.getBoundingClientRect();
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const newTime = ratio * audio.duration;
    audio.currentTime = newTime;
    progressPlay.style.width = (ratio * 100) + '%';
    playedTime.innerText = formatTime(audio.currentTime);
}

// 播放模式控制
var modeId = 1; // 1: 顺序播放, 2: 列表循环, 3: 随机播放

/**
 * 切换播放模式
 */
playMode.addEventListener('click', function () {
    modeId++;
    if (modeId > 3) {
        modeId = 1;
    }
    // 更新播放模式图标
    playMode.style.backgroundImage = `url('img/mode${modeId}.png')`;

})

// 自动播放下一首（歌曲播放结束时）
audio.addEventListener('ended', function () {
    if (modeId == 1) {
        // 顺序播放：播放完就停止，不自动下一首
        audio.pause();
        playPause.classList.remove('icon-pause');
        playPause.classList.add('icon-play');
        rotateRecordStop();
    } else {
        // 列表循环或随机播放：自动播放下一首
        playNext();
    }
})

// 初始化音量
var lastVolume = 70;
audio.volume = lastVolume / 100;

// 音量控制
volume.addEventListener('click', setVolume);

/**
 * 切换静音状态
 */
function setVolume() {
    if (audio.muted || audio.volume == 0) {
        // 取消静音
        audio.muted = false;
        volumeTogger.value = lastVolume;
        audio.volume = lastVolume / 100;
    } else {
        // 设置为静音
        audio.muted = true;
        lastVolume = volumeTogger.value;
        volumeTogger.value = 0;
    }
    updateVolumeIcon();
}

// 监听音量滑块变化
volumeTogger.addEventListener('input', updateVolume);

/**
 * 更新音量大小
 */
function updateVolume() {
    const volumeValue = volumeTogger.value / 100;
    audio.volume = volumeValue;
    if (volumeValue > 0) {
        audio.muted = false;
        updateVolumeIcon();
    }
}

/**
 * 更新音量图标显示
 */
function updateVolumeIcon() {
    if (audio.muted || audio.volume == 0) {
        volume.style.backgroundImage = `url('img/静音.png')`;
    } else {
        volume.style.backgroundImage = `url('img/音量.png')`;
    }
}

// MV 播放：在当前页面弹出遮罩层播放视频
if (mvIcon && mvOverlay && mvPlayer && mvBackBtn) {
    // 点击 MV 图标时，显示视频并播放
    mvIcon.addEventListener('click', function () {
        var current = songs[musicId] || {};
        var mvUrl = current.mv || defaultMvs[musicId % defaultMvs.length];
        if (!mvUrl) {
            alert('暂无对应的 MV');
            return;
        }

        // 暂停当前音乐播放
        if (!audio.paused) {
            audio.pause();
            rotateRecordStop();
            playPause.classList.remove('icon-pause');
            playPause.classList.add('icon-play');
        }

        // 设置视频地址并显示遮罩层
        mvPlayer.src = mvUrl;
        mvOverlay.style.display = 'flex';
        mvPlayer.play();
    });

    // 返回按钮：关闭遮罩层并暂停视频
    mvBackBtn.addEventListener('click', function () {
        mvPlayer.pause();
        mvPlayer.currentTime = 0;
        mvOverlay.style.display = 'none';
        // 如果需要返回时自动继续播放音乐，可以在这里调用 initAndPlay() 或 audio.play()
    });
}

// 倍速播放控制
speed.addEventListener('click', function () {
    if (audio.playbackRate == 1) {
        // 切换到1.5倍速
        audio.playbackRate = 1.5;
        speed.innerText = '1.5x';
    } else if (audio.playbackRate == 1.5) {
        // 切换到2倍速
        audio.playbackRate = 2;
        speed.innerText = '2.0x';
    } else {
        // 切换到正常速度
        audio.playbackRate = 1;
        speed.innerText = '1.0x';
    }
})

// 歌曲列表显示控制
listIcon.addEventListener('click', function () {
    listContainer.classList.remove('list-hide');
    listContainer.classList.add('list-show');
    closeContainer.style.display = 'block';
    listContainer.style.display = 'block';
})

// 关闭歌曲列表
closeContainer.addEventListener('click', function () {
    listContainer.classList.remove('list-show');
    listContainer.classList.add('list-hide');
    closeContainer.style.display = 'none';
    // listContainer.style.display = 'none';
})

/**
 * 创建歌曲列表
 * 动态生成歌曲列表项并绑定点击事件
 */
function createMusic() {
    for (let i = 0; i < songs.length; i++) {
        let div = document.createElement('div');
        div.innerText = songs[i].name;
        musicList.appendChild(div);
        // 为每个歌曲项添加点击事件
        div.addEventListener('click', function () {
            musicId = i;
            initAndPlay();
            listContainer.classList.remove('list-show');
            listContainer.classList.add('list-hide');
            closeContainer.style.display = 'none';
            // listContainer.style.display = 'none';
        })
    }
}

// 页面加载完成后创建歌曲列表
document.addEventListener('DOMContentLoaded', createMusic);