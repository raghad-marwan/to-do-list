// ============ العناصر ============
const taskInput = document.getElementById('taskInput');
const categorySelect = document.getElementById('categorySelect');
const addBtn = document.getElementById('addBtn');
const searchInput = document.getElementById('searchInput');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const totalTasksSpan = document.getElementById('totalTasks');
const completedTasksSpan = document.getElementById('completedTasks');
const progressFill = document.querySelector('.progress-fill');
const progressText = document.querySelector('.progress-text');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');
const themeToggle = document.getElementById('themeToggle');
const notification = document.getElementById('notification');

// ============ الحالة ============
let tasks = JSON.parse(localStorage.getItem('smartTasks')) || [];
let currentFilter = 'all';
let searchTerm = '';

// ============ حفظ البيانات ============
function saveTasks() {
    localStorage.setItem('smartTasks', JSON.stringify(tasks));
}

// ============ إشعار ============
function showNotification(message, type = 'success') {
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    setTimeout(() => {
        notification.classList.remove('show');
    }, 2000);
}

// ============ تحديث الإحصائيات ============
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    
    totalTasksSpan.textContent = total;
    completedTasksSpan.textContent = completed;
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `${percentage}%`;
    
    // إظهار/إخفاء الحالة الفارغة
    if (total === 0) {
        emptyState.classList.add('show');
    } else {
        emptyState.classList.remove('show');
    }
}

// ============ تنسيق الوقت ============
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'الآن';
    if (diff < 3600000) return `منذ ${Math.floor(diff / 60000)} دقيقة`;
    if (diff < 86400000) return `منذ ${Math.floor(diff / 3600000)} ساعة`;
    
    return date.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ============ فئة المهمة ============
function getCategoryEmoji(category) {
    const emojis = {
        personal: '👤',
        work: '💼',
        study: '📚'
    };
    return emojis[category] || '📌';
}

// ============ عرض المهام ============
function renderTasks() {
    taskList.innerHTML = '';
    
    // تطبيق الفلترة والبحث
    let filteredTasks = tasks.filter(task => {
        // فلترة
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });
    
    // بحث
    if (searchTerm) {
        filteredTasks = filteredTasks.filter(task =>
            task.text.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    if (filteredTasks.length === 0) {
        emptyState.classList.add('show');
    } else {
        emptyState.classList.remove('show');
    }
    
    // عرض المهام
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.draggable = true;
        li.dataset.id = task.id;
        
        li.innerHTML = `
            <input 
                type="checkbox" 
                class="task-checkbox" 
                ${task.completed ? 'checked' : ''}
                onchange="toggleComplete(${task.id})"
            >
            <span class="task-category">${getCategoryEmoji(task.category)}</span>
            <div class="task-content">
                <span class="task-text">${escapeHtml(task.text)}</span>
                <span class="task-time">⏰ ${formatDate(task.createdAt)}</span>
            </div>
            <div class="task-actions">
                <button class="edit-btn" onclick="editTask(${task.id})" title="تعديل">
                    ✏️
                </button>
                <button class="delete-btn" onclick="deleteTask(${task.id})" title="حذف">
                    🗑️
                </button>
            </div>
        `;
        
        taskList.appendChild(li);
    });
    
    updateStats();
}

// ============ إضافة مهمة ============
function addTask() {
    const text = taskInput.value.trim();
    if (!text) {
        taskInput.focus();
        return;
    }
    
    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        category: categorySelect.value,
        createdAt: new Date().toISOString()
    };
    
    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    
    taskInput.value = '';
    taskInput.focus();
    showNotification('✅ تمت إضافة المهمة بنجاح');
}

// ============ تبديل الحالة ============
function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        
        if (task.completed) {
            showNotification('🎉 مهمة مكتملة! أحسنت');
        }
    }
}

// ============ حذف مهمة ============
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
    showNotification('🗑️ تم حذف المهمة', 'error');
}

// ============ تعديل مهمة ============
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    const newText = prompt('✏️ عدّل المهمة:', task.text);
    if (newText !== null && newText.trim() !== '') {
        task.text = newText.trim();
        saveTasks();
        renderTasks();
        showNotification('✅ تم تعديل المهمة');
    }
}

// ============ مسح المكتملة ============
function clearCompleted() {
    const completedCount = tasks.filter(t => t.completed).length;
    if (completedCount === 0) return;
    
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
    showNotification(`🗑️ تم مسح ${completedCount} مهمة مكتملة`, 'error');
}

// ============ تعقيم النص ============
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============ الوضع الليلي ============
function toggleTheme() {
    const body = document.body;
    const icon = themeToggle.querySelector('i');
    
    if (body.getAttribute('data-theme') === 'dark') {
        body.removeAttribute('data-theme');
        icon.className = 'fas fa-moon';
        localStorage.setItem('theme', 'light');
    } else {
        body.setAttribute('data-theme', 'dark');
        icon.className = 'fas fa-sun';
        localStorage.setItem('theme', 'dark');
    }
}

// ============ الأحداث ============
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

searchInput.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderTasks();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

clearCompletedBtn.addEventListener('click', clearCompleted);

themeToggle.addEventListener('click', toggleTheme);

// ============ تحميل الإعدادات ============
function loadSettings() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.querySelector('i').className = 'fas fa-sun';
    }
}

// ============ بدء التشغيل ============
loadSettings();
renderTasks();