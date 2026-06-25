/**
 * ZenithTask - Premium Productivity Hub JavaScript Controller
 * Powered by HTML5, CSS3, ES6 JS and LocalStorage
 */

// ==========================================================================
// 1. Initial State & Setup
// ==========================================================================

const DEFAULT_CATEGORIES = [
  { id: 'work', name: 'Work', color: '#8B5CF6', icon: 'briefcase' },
  { id: 'personal', name: 'Personal', color: '#3B82F6', icon: 'user' },
  { id: 'study', name: 'Study', color: '#10B981', icon: 'book' },
  { id: 'shopping', name: 'Shopping', color: '#EC4899', icon: 'shopping-cart' },
  { id: 'fitness', name: 'Fitness', color: '#F59E0B', icon: 'dumbbell' },
  { id: 'travel', name: 'Travel', color: '#06B6D4', icon: 'plane' },
  { id: 'finance', name: 'Finance', color: '#14B8A6', icon: 'dollar-sign' },
  { id: 'health', name: 'Health', color: '#EF4444', icon: 'heart' }
];

const INITIAL_TASKS = [
  {
    id: 'task-1',
    title: 'Design ZenithTask UI/UX specs',
    desc: 'Establish layout guidelines, color pallets, glassmorphism CSS components, and dark/light system constants.',
    category: 'work',
    priority: 'high',
    dueDate: new Date().toISOString().split('T')[0], // Today
    dueTime: '14:00',
    color: '#8B5CF6',
    emoji: '💻',
    completed: true,
    progress: 100,
    pinned: true,
    favorite: true,
    archived: false,
    createdTime: Date.now() - 3600000 * 4
  },
  {
    id: 'task-2',
    title: 'Weekly sprint review with team',
    desc: 'Go over new deliverables, task metrics, and calendar timelines. Bring PDF summary report.',
    category: 'work',
    priority: 'urgent',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '17:30',
    color: '#EF4444',
    emoji: '🎯',
    completed: false,
    progress: 50,
    pinned: true,
    favorite: false,
    archived: false,
    createdTime: Date.now() - 3600000 * 2
  },
  {
    id: 'task-3',
    title: 'Pick up groceries & meal prep',
    desc: 'Salads, fruits, chicken breasts, eggs, and protein bars from the organic market.',
    category: 'shopping',
    priority: 'medium',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    dueTime: '18:00',
    color: '#EC4899',
    emoji: '🛒',
    completed: false,
    progress: 0,
    pinned: false,
    favorite: true,
    archived: false,
    createdTime: Date.now() - 3600000 * 12
  },
  {
    id: 'task-4',
    title: 'Gym session - Legs and Core',
    desc: 'Squats, lunges, calf raises, leg extensions, planks, and high-intensity interval training.',
    category: 'fitness',
    priority: 'low',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    dueTime: '08:00',
    color: '#F59E0B',
    emoji: '💪',
    completed: false,
    progress: 0,
    pinned: false,
    favorite: false,
    archived: false,
    createdTime: Date.now() - 3600000 * 24
  }
];

class TodoApp {
  constructor() {
    this.tasks = [];
    this.categories = [];
    
    // View state
    this.currentFilter = 'all'; // 'all', 'today', 'pending', 'completed', 'high-priority', 'favorites', 'pinned', 'archived', or specific category ID
    this.currentSort = 'newest';
    this.currentView = 'list'; // 'list', 'grid', 'kanban', 'calendar', 'analytics'
    this.selectedTaskIds = new Set();
    this.calendarCurrentDate = new Date();
    this.activeColorLabel = '#3B82F6';
    this.activeEmoji = '📝';
    this.theme = 'dark';
    
    // Voice speech recognition placeholder
    this.recognition = null;
    this.isRecording = false;
    this.voiceRecognition = null;
    this.isVoiceOverlayListening = false;
    this.parsedTaskResults = null;

    // Charts instances
    this.charts = {
      trend: null,
      status: null,
      category: null,
      priority: null
    };

    this.init();
  }

  init() {
    this.loadFromLocalStorage();
    this.setupDOM();
    this.setupEventListeners();
    this.setupSpeechRecognition();
    this.updateCurrentDate();
    this.render();
  }

  loadFromLocalStorage() {
    // Tasks
    const storedTasks = localStorage.getItem('zenith_tasks');
    if (storedTasks) {
      this.tasks = JSON.parse(storedTasks);
    } else {
      this.tasks = [...INITIAL_TASKS];
      this.saveTasks();
    }

    // Categories
    const storedCategories = localStorage.getItem('zenith_categories');
    if (storedCategories) {
      this.categories = JSON.parse(storedCategories);
    } else {
      this.categories = [...DEFAULT_CATEGORIES];
      this.saveCategories();
    }

    // Theme
    const storedTheme = localStorage.getItem('zenith_theme');
    if (storedTheme) {
      this.theme = storedTheme;
      document.documentElement.setAttribute('data-theme', storedTheme);
    }
  }

  saveTasks() {
    localStorage.setItem('zenith_tasks', JSON.stringify(this.tasks));
  }

  saveCategories() {
    localStorage.setItem('zenith_categories', JSON.stringify(this.categories));
  }

  // ==========================================================================
  // 2. DOM Elements & Event Listeners setup
  // ==========================================================================
  setupDOM() {
    // Form Inputs
    this.taskTitleInput = document.getElementById('taskTitleInput');
    this.taskDescInput = document.getElementById('taskDescInput');
    this.taskCategorySelect = document.getElementById('taskCategorySelect');
    this.taskPrioritySelect = document.getElementById('taskPrioritySelect');
    this.taskDueDateInput = document.getElementById('taskDueDateInput');
    this.taskDueTimeInput = document.getElementById('taskDueTimeInput');
    this.taskInputContainer = document.getElementById('taskInputContainer');
    this.taskInputExpanded = document.getElementById('taskInputExpanded');
    this.submitAddTaskBtn = document.getElementById('submitAddTaskBtn');
    this.cancelAddTaskBtn = document.getElementById('cancelAddTaskBtn');
    this.voiceInputBtn = document.getElementById('voiceInputBtn');
    this.emojiPickerBtn = document.getElementById('emojiPickerBtn');
    this.selectedEmojiDisplay = document.getElementById('selectedEmojiDisplay');
    this.emojiDropdownPanel = document.getElementById('emojiDropdownPanel');

    // Controls
    this.taskSearchInput = document.getElementById('taskSearchInput');
    this.taskSortSelect = document.getElementById('taskSortSelect');
    this.actionDropdownBtn = document.getElementById('actionDropdownBtn');
    this.actionsMenu = document.getElementById('actionsMenu');
    this.clearCompletedBtn = document.getElementById('clearCompletedBtn');
    
    // Lists Containers
    this.tasksListGridContainer = document.getElementById('tasksListGridContainer');
    this.emptyStateContainer = document.getElementById('emptyStateContainer');
    this.listGridViewPanel = document.getElementById('listGridViewPanel');
    
    // Kanban panels
    this.kanbanViewPanel = document.getElementById('kanbanViewPanel');
    this.kanbanTodoContainer = document.getElementById('kanbanTodoContainer');
    this.kanbanProgressContainer = document.getElementById('kanbanProgressContainer');
    this.kanbanCompletedContainer = document.getElementById('kanbanCompletedContainer');
    
    // Calendar panels
    this.calendarViewPanel = document.getElementById('calendarViewPanel');
    this.calendarMonthYearDisplay = document.getElementById('calendarMonthYearDisplay');
    this.calendarGrid = document.getElementById('calendarGrid');

    // Analytics panel
    this.analyticsViewPanel = document.getElementById('analyticsViewPanel');

    // Modals
    this.taskEditModal = document.getElementById('taskEditModal');
    this.customCategoryModal = document.getElementById('customCategoryModal');
    this.shortcutsModal = document.getElementById('shortcutsModal');
    
    // Sidebar list
    this.sidebarCategoryList = document.getElementById('sidebarCategoryList');

    // Voice Assistant UI elements
    this.voiceOverlay = document.getElementById('voiceOverlay');
    this.voiceListenState = document.getElementById('voiceListenState');
    this.voiceResultState = document.getElementById('voiceResultState');
    this.voiceStatusText = document.getElementById('voiceStatusText');
    this.voiceLiveTranscript = document.getElementById('voiceLiveTranscript');
    this.voiceWaveform = document.getElementById('voiceWaveform');
    this.voiceMicCircleBtn = document.getElementById('voiceMicCircleBtn');
    this.voiceStatusAnalyzing = document.getElementById('voiceStatusAnalyzing');
    this.parsedTaskCard = document.getElementById('parsedTaskCard');
    this.voiceFallbackInput = document.getElementById('voiceFallbackInput');
    this.voiceFallbackSubmitBtn = document.getElementById('voiceFallbackSubmitBtn');
    this.sidebarVoiceTaskBtn = document.getElementById('sidebarVoiceTaskBtn');
    this.taskReminderInput = document.getElementById('taskReminderInput');
    this.editTaskReminder = document.getElementById('editTaskReminder');
  }

  setupEventListeners() {
    // 1. Expand input on focus
    this.taskTitleInput.addEventListener('focus', () => {
      this.taskInputExpanded.style.display = 'flex';
    });

    // 2. Cancel Add Task
    this.cancelAddTaskBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.resetInputSection();
    });

    // 3. Color dot picker trigger
    document.querySelectorAll('.color-options .color-dot').forEach(dot => {
      dot.addEventListener('click', (e) => {
        document.querySelectorAll('.color-options .color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        this.activeColorLabel = dot.getAttribute('data-color');
      });
    });

    // 4. Emoji Dropdown
    this.emojiPickerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const display = this.emojiDropdownPanel.style.display;
      this.emojiDropdownPanel.style.display = display === 'block' ? 'none' : 'block';
    });

    this.emojiDropdownPanel.querySelectorAll('.emoji-grid span').forEach(span => {
      span.addEventListener('click', (e) => {
        this.activeEmoji = span.innerText;
        this.selectedEmojiDisplay.innerText = span.innerText;
        this.emojiDropdownPanel.style.display = 'none';
      });
    });

    // Close picker when clicking outside
    document.addEventListener('click', (e) => {
      if (!this.emojiPickerBtn.contains(e.target)) {
        this.emojiDropdownPanel.style.display = 'none';
      }
      if (!this.actionDropdownBtn.contains(e.target)) {
        this.actionsMenu.style.display = 'none';
      }
    });

    // 5. Submit Add Task
    this.submitAddTaskBtn.addEventListener('click', () => {
      this.handleAddTask();
    });

    // 6. Voice Input Handler
    this.voiceInputBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleVoiceInput();
    });

    // 7. Sidebar Filter Navigation
    document.querySelectorAll('.filter-list .filter-item').forEach(item => {
      item.addEventListener('click', () => {
        document.querySelectorAll('.filter-list .filter-item').forEach(i => i.classList.remove('active'));
        document.querySelectorAll('.category-list .category-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        this.currentFilter = item.getAttribute('data-filter');
        this.render();
      });
    });

    // 8. New Category trigger
    document.getElementById('addCategoryBtn').addEventListener('click', () => {
      this.openModal(this.customCategoryModal);
    });

    document.getElementById('cancelCategoryModalBtn').addEventListener('click', () => {
      this.closeModal(this.customCategoryModal);
    });

    document.getElementById('saveCategoryModalBtn').addEventListener('click', () => {
      this.handleAddCategory();
    });

    // Category modal color dots
    document.querySelectorAll('#newCategoryColors .color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        document.querySelectorAll('#newCategoryColors .color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
      });
    });

    // 9. View Switcher Tabs
    document.querySelectorAll('.view-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.view-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentView = btn.getAttribute('data-view');
        this.render();
      });
    });

    // 10. Sort Selector
    this.taskSortSelect.addEventListener('change', () => {
      this.currentSort = this.taskSortSelect.value;
      this.render();
    });

    // 11. Search Input Filter
    this.taskSearchInput.addEventListener('input', () => {
      this.render();
    });

    // 12. Actions Dropdown toggle
    this.actionDropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const display = this.actionsMenu.style.display;
      this.actionsMenu.style.display = display === 'block' ? 'none' : 'block';
    });

    // 13. Clear Completed
    this.clearCompletedBtn.addEventListener('click', () => {
      this.tasks = this.tasks.filter(t => !t.completed);
      this.saveTasks();
      this.showToast('Cleared completed tasks!', 'info');
      this.render();
    });

    // 14. Theme Toggle
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      this.theme = this.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', this.theme);
      localStorage.setItem('zenith_theme', this.theme);
      this.showToast(`Switched to ${this.theme} mode`, 'info');
    });

    // 15. Shortcuts Modal triggers
    document.getElementById('shortcutsBtn').addEventListener('click', () => {
      this.openModal(this.shortcutsModal);
    });
    document.getElementById('closeShortcutsModalBtn').addEventListener('click', () => {
      this.closeModal(this.shortcutsModal);
    });
    document.getElementById('closeShortcutsFooterBtn').addEventListener('click', () => {
      this.closeModal(this.shortcutsModal);
    });

    // 16. Keyboard Shortcuts Handler
    document.addEventListener('keydown', (e) => {
      // Focus search: '/'
      if (e.key === '/' && document.activeElement !== this.taskSearchInput && document.activeElement !== this.taskTitleInput && document.activeElement !== this.taskDescInput) {
        e.preventDefault();
        this.taskSearchInput.focus();
      }
      // Toggle theme: 't' or 'T'
      if ((e.key === 't' || e.key === 'T') && document.activeElement === document.body) {
        document.getElementById('themeToggleBtn').click();
      }
      // Open Help: '?'
      if (e.key === '?' && document.activeElement === document.body) {
        this.openModal(this.shortcutsModal);
      }
      // Open New Task details: 'n' or 'N'
      if ((e.key === 'n' || e.key === 'N') && document.activeElement === document.body) {
        e.preventDefault();
        this.taskTitleInput.focus();
      }
      // Close Modal: 'Escape'
      if (e.key === 'Escape') {
        this.closeAllModals();
        this.resetInputSection();
      }
    });

    // 17. Calendar Navigators
    document.getElementById('calendarPrevMonthBtn').addEventListener('click', () => {
      this.calendarCurrentDate.setMonth(this.calendarCurrentDate.getMonth() - 1);
      this.renderCalendar();
    });
    document.getElementById('calendarNextMonthBtn').addEventListener('click', () => {
      this.calendarCurrentDate.setMonth(this.calendarCurrentDate.getMonth() + 1);
      this.renderCalendar();
    });

    // 18. Export JSON
    document.getElementById('exportTasksBtn').addEventListener('click', () => {
      this.handleExportJSON();
    });

    // 19. Import JSON trigger
    const fileInput = document.getElementById('importTasksInput');
    document.getElementById('importTasksTrigger').addEventListener('click', () => {
      fileInput.click();
    });
    fileInput.addEventListener('change', (e) => {
      this.handleImportJSON(e);
    });

    // 20. Print tasks
    document.getElementById('printTasksBtn').addEventListener('click', () => {
      window.print();
    });

    // 21. Download PDF
    document.getElementById('downloadPdfBtn').addEventListener('click', () => {
      this.handleDownloadPDF();
    });

    // 22. Empty State Add Task CTA button
    document.getElementById('emptyStateAddBtn').addEventListener('click', () => {
      this.taskTitleInput.focus();
    });

    // 23. Edit Task Modal Setup
    document.getElementById('closeEditModalBtn').addEventListener('click', () => this.closeModal(this.taskEditModal));
    document.getElementById('cancelEditModalBtn').addEventListener('click', () => this.closeModal(this.taskEditModal));
    document.getElementById('saveEditModalBtn').addEventListener('click', () => this.handleSaveEdit());
    
    // Edit emoji trigger
    const editEmojiBtn = document.getElementById('editEmojiPickerBtn');
    const editEmojiPanel = document.getElementById('editEmojiDropdownPanel');
    const editSelectedEmojiDisplay = document.getElementById('editSelectedEmojiDisplay');
    
    editEmojiBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const display = editEmojiPanel.style.display;
      editEmojiPanel.style.display = display === 'block' ? 'none' : 'block';
    });

    editEmojiPanel.querySelectorAll('.emoji-grid span').forEach(span => {
      span.addEventListener('click', () => {
        editSelectedEmojiDisplay.innerText = span.innerText;
        editEmojiPanel.style.display = 'none';
      });
    });

    // Edit color picker setup
    document.querySelectorAll('#editColorOptions .color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        document.querySelectorAll('#editColorOptions .color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
      });
    });

    // 24. Bulk Actions Bar
    document.getElementById('bulkSelectAllCheckbox').addEventListener('change', (e) => {
      const isChecked = e.target.checked;
      const filtered = this.getFilteredTasks();
      if (isChecked) {
        filtered.forEach(t => this.selectedTaskIds.add(t.id));
      } else {
        filtered.forEach(t => this.selectedTaskIds.delete(t.id));
      }
      this.updateBulkActionBar();
      this.renderTaskCardsOnly(); // re-renders only checkboxes
    });

    document.getElementById('bulkCompleteBtn').addEventListener('click', () => {
      this.tasks.forEach(t => {
        if (this.selectedTaskIds.has(t.id)) {
          t.completed = true;
          t.progress = 100;
        }
      });
      this.saveTasks();
      this.selectedTaskIds.clear();
      this.showToast('Tasks completed in bulk!', 'success');
      this.updateBulkActionBar();
      this.render();
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
    });

    document.getElementById('bulkDeleteBtn').addEventListener('click', () => {
      this.tasks = this.tasks.filter(t => !this.selectedTaskIds.has(t.id));
      this.saveTasks();
      this.selectedTaskIds.clear();
      this.showToast('Tasks deleted in bulk!', 'danger');
      this.updateBulkActionBar();
      this.render();
    });

    document.getElementById('bulkCancelBtn').addEventListener('click', () => {
      this.selectedTaskIds.clear();
      this.updateBulkActionBar();
      this.renderTaskCardsOnly();
    });

    // 25. Sidebar Voice Task Button
    if (this.sidebarVoiceTaskBtn) {
      this.sidebarVoiceTaskBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.openVoiceOverlay();
      });
    }

    // Voice overlay close
    const closeOverlayBtn = document.getElementById('closeVoiceOverlayBtn');
    if (closeOverlayBtn) {
      closeOverlayBtn.addEventListener('click', () => this.closeVoiceOverlay());
    }

    // Voice mic toggle inside overlay
    if (this.voiceMicCircleBtn) {
      this.voiceMicCircleBtn.addEventListener('click', () => {
        this.handleVoiceOverlayMicToggle();
      });
    }

    // Fallback Submit
    if (this.voiceFallbackSubmitBtn) {
      this.voiceFallbackSubmitBtn.addEventListener('click', () => {
        const text = this.voiceFallbackInput.value.trim();
        if (text) {
          this.processVoiceTranscript(text);
          this.voiceFallbackInput.value = '';
        }
      });
    }
    if (this.voiceFallbackInput) {
      this.voiceFallbackInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const text = this.voiceFallbackInput.value.trim();
          if (text) {
            this.processVoiceTranscript(text);
            this.voiceFallbackInput.value = '';
          }
        }
      });
    }

    // Action buttons inside parsed card
    const saveImmediatelyBtn = document.getElementById('voiceSaveImmediatelyBtn');
    if (saveImmediatelyBtn) {
      saveImmediatelyBtn.addEventListener('click', () => {
        this.saveVoiceTaskImmediately();
      });
    }

    const editReviewBtn = document.getElementById('voiceEditReviewBtn');
    if (editReviewBtn) {
      editReviewBtn.addEventListener('click', () => {
        this.reviewVoiceTask();
      });
    }
  }

  setupSpeechRecognition() {
    // Basic setup for the API instance
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.voiceRecognition = new SpeechRecognition();
      this.voiceRecognition.continuous = false;
      this.voiceRecognition.lang = 'en-IN'; // Mix of Hindi and English
      this.voiceRecognition.interimResults = true;

      this.voiceRecognition.onstart = () => {
        this.isVoiceOverlayListening = true;
        if (this.voiceMicCircleBtn) this.voiceMicCircleBtn.classList.add('listening');
        if (this.voiceWaveform) this.voiceWaveform.classList.add('active');
        if (this.voiceStatusText) this.voiceStatusText.innerText = "Listening... Speak naturally!";
      };

      this.voiceRecognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const displayTranscript = finalTranscript || interimTranscript;
        if (this.voiceLiveTranscript && displayTranscript) {
          this.voiceLiveTranscript.innerText = displayTranscript;
          this.voiceLiveTranscript.classList.add('has-text');
        }
      };

      this.voiceRecognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          this.showToast('Microphone permission denied.', 'danger');
        } else {
          this.showToast(`Voice search error: ${event.error}`, 'danger');
        }
        this.stopVoiceOverlayListening();
      };

      this.voiceRecognition.onend = () => {
        const transcript = this.voiceLiveTranscript.innerText.trim();
        this.stopVoiceOverlayListening();
        if (transcript && transcript !== 'Say something naturally... "Lunch tomorrow at 1 PM" or "Kal 5 baje meeting"') {
          this.processVoiceTranscript(transcript);
        }
      };
    } else {
      console.log('Web Speech API is not supported in this browser.');
    }
  }

  openVoiceOverlay() {
    if (this.voiceOverlay) {
      this.voiceOverlay.classList.add('active');
    }

    // Reset overlay layout
    if (this.voiceListenState) this.voiceListenState.style.display = 'flex';
    if (this.voiceResultState) this.voiceResultState.style.display = 'none';
    if (this.voiceLiveTranscript) {
      this.voiceLiveTranscript.innerText = 'Say something naturally... "Lunch tomorrow at 1 PM" or "Kal 5 baje meeting"';
      this.voiceLiveTranscript.classList.remove('has-text');
    }
    if (this.voiceStatusText) this.voiceStatusText.innerText = 'Click the microphone to start';
    if (this.voiceMicCircleBtn) this.voiceMicCircleBtn.classList.remove('listening');
    if (this.voiceWaveform) this.voiceWaveform.classList.remove('active');

    // Auto-start listening if supported
    if (this.voiceRecognition) {
      setTimeout(() => {
        this.startVoiceOverlayListening();
      }, 300);
    } else {
      this.showToast('Speech recognition not supported. Type your task below.', 'warning');
    }
  }

  closeVoiceOverlay() {
    this.stopVoiceOverlayListening();
    if (this.voiceOverlay) {
      this.voiceOverlay.classList.remove('active');
    }
    this.parsedTaskResults = null;
  }

  startVoiceOverlayListening() {
    if (!this.voiceRecognition) return;
    try {
      this.voiceRecognition.start();
    } catch (e) {
      console.error('Failed to start speech recognition:', e);
    }
  }

  stopVoiceOverlayListening() {
    this.isVoiceOverlayListening = false;
    if (this.voiceMicCircleBtn) this.voiceMicCircleBtn.classList.remove('listening');
    if (this.voiceWaveform) this.voiceWaveform.classList.remove('active');
    if (this.voiceRecognition) {
      try {
        this.voiceRecognition.stop();
      } catch (e) {}
    }
  }

  handleVoiceOverlayMicToggle() {
    if (this.isVoiceOverlayListening) {
      this.stopVoiceOverlayListening();
      if (this.voiceStatusText) this.voiceStatusText.innerText = 'Stopped listening';
    } else {
      if (this.voiceLiveTranscript) {
        this.voiceLiveTranscript.innerText = '';
        this.voiceLiveTranscript.classList.remove('has-text');
      }
      this.startVoiceOverlayListening();
    }
  }

  handleVoiceInput() {
    this.openVoiceOverlay();
  }

  stopSpeechRecording() {
    this.stopVoiceOverlayListening();
  }

  processVoiceTranscript(transcript) {
    if (this.voiceListenState) this.voiceListenState.style.display = 'none';
    if (this.voiceResultState) this.voiceResultState.style.display = 'flex';
    if (this.voiceStatusAnalyzing) this.voiceStatusAnalyzing.style.display = 'flex';
    if (this.parsedTaskCard) this.parsedTaskCard.style.display = 'none';

    // Simulate smart AI analysis delay
    setTimeout(() => {
      const parsed = this.parseVoiceTranscript(transcript);
      this.parsedTaskResults = parsed;

      // Populate elements
      document.getElementById('parsedTitle').innerText = parsed.title;
      
      const d = parsed.dueDate ? new Date(parsed.dueDate.split('-')[0], parsed.dueDate.split('-')[1]-1, parsed.dueDate.split('-')[2]) : null;
      const formattedDate = d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Today';
      document.getElementById('parsedDate').innerText = formattedDate;
      document.getElementById('parsedTime').innerText = parsed.dueTime || 'Not set';
      
      const catObj = this.categories.find(c => c.id === parsed.category) || { name: parsed.category };
      document.getElementById('parsedCategory').innerText = catObj.name;
      
      document.getElementById('parsedPriority').innerText = parsed.priority.charAt(0).toUpperCase() + parsed.priority.slice(1);
      document.getElementById('parsedReminder').innerText = parsed.reminder ? 'Yes' : 'No';

      if (this.voiceStatusAnalyzing) this.voiceStatusAnalyzing.style.display = 'none';
      if (this.parsedTaskCard) this.parsedTaskCard.style.display = 'flex';
      
      // Success micro-sound or confetti trigger if they want
      confetti({ particleCount: 30, spread: 40, origin: { y: 0.6 } });
    }, 800);
  }

  saveVoiceTaskImmediately() {
    if (!this.parsedTaskResults) return;
    
    const cat = this.categories.find(c => c.id === this.parsedTaskResults.category);
    let taskColor = '#3B82F6';
    let taskEmoji = '📝';
    if (cat) {
      taskColor = cat.color;
      const emojiMap = { briefcase: '💼', user: '👤', book: '📚', 'shopping-cart': '🛒', dumbbell: '💪', plane: '✈️', 'dollar-sign': '💰', heart: '❤️' };
      taskEmoji = emojiMap[cat.icon] || '📝';
    }

    const newTask = {
      id: `task-${Date.now()}`,
      title: this.parsedTaskResults.title,
      desc: 'Created via AI Voice Assistant',
      category: this.parsedTaskResults.category,
      priority: this.parsedTaskResults.priority,
      dueDate: this.parsedTaskResults.dueDate,
      dueTime: this.parsedTaskResults.dueTime,
      color: taskColor,
      emoji: taskEmoji,
      completed: false,
      progress: 0,
      pinned: false,
      favorite: false,
      archived: false,
      reminder: this.parsedTaskResults.reminder,
      createdTime: Date.now()
    };

    this.tasks.push(newTask);
    this.saveTasks();
    
    // Success effects
    confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
    this.showToast('Voice task added successfully.', 'success');
    
    this.closeVoiceOverlay();
    this.render();
  }

  reviewVoiceTask() {
    if (!this.parsedTaskResults) return;

    this.taskTitleInput.value = this.parsedTaskResults.title;
    this.taskDescInput.value = 'Created via AI Voice Assistant';
    this.taskCategorySelect.value = this.parsedTaskResults.category;
    this.taskPrioritySelect.value = this.parsedTaskResults.priority;
    this.taskDueDateInput.value = this.parsedTaskResults.dueDate;
    this.taskDueTimeInput.value = this.parsedTaskResults.dueTime;
    if (this.taskReminderInput) this.taskReminderInput.checked = this.parsedTaskResults.reminder;

    // Apply color and emoji matching the category
    const cat = this.categories.find(c => c.id === this.parsedTaskResults.category);
    if (cat) {
      this.activeColorLabel = cat.color;
      const emojiMap = { briefcase: '💼', user: '👤', book: '📚', 'shopping-cart': '🛒', dumbbell: '💪', plane: '✈️', 'dollar-sign': '💰', heart: '❤️' };
      this.activeEmoji = emojiMap[cat.icon] || '📝';
      this.selectedEmojiDisplay.innerText = this.activeEmoji;

      document.querySelectorAll('.color-options .color-dot').forEach(d => {
        d.classList.remove('active');
        if (d.getAttribute('data-color') === cat.color) {
          d.classList.add('active');
        }
      });
    }

    this.closeVoiceOverlay();
    
    // Focus and expand form
    this.taskTitleInput.focus();
    this.taskInputExpanded.style.display = 'flex';
    this.showToast('Voice task details loaded into form.', 'info');
  }

  parseVoiceTranscript(text) {
    const originalText = text;
    text = text.toLowerCase().trim();

    const parsed = {
      title: '',
      dueDate: new Date().toISOString().split('T')[0],
      dueTime: '',
      category: 'personal',
      priority: 'medium',
      reminder: false
    };

    let matchedPhrases = [];

    const getNextWeekday = (dayName) => {
      const weekdays = {
        sunday: 0, ravivar: 0,
        monday: 1, somvar: 1,
        tuesday: 2, mangalvar: 2,
        wednesday: 3, budhvar: 3,
        thursday: 4, guruvar: 4, veervar: 4,
        friday: 5, shukravar: 5,
        saturday: 6, shanivar: 6
      };
      const targetDay = weekdays[dayName];
      if (targetDay === undefined) return null;
      const today = new Date();
      const todayDay = today.getDay();
      let diff = targetDay - todayDay;
      if (diff <= 0) diff += 7;
      const nextDate = new Date();
      nextDate.setDate(today.getDate() + diff);
      return nextDate.toISOString().split('T')[0];
    };

    if (/\btomorrow\b/i.test(text) || /\bkal\b/i.test(text)) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      parsed.dueDate = tomorrow.toISOString().split('T')[0];
      const match = text.match(/\btomorrow\b|\bkal\b/i);
      if (match) matchedPhrases.push(match[0]);
    }
    else if (/\bday after tomorrow\b/i.test(text) || /\bparso\b/i.test(text)) {
      const dayAfter = new Date();
      dayAfter.setDate(dayAfter.getDate() + 2);
      parsed.dueDate = dayAfter.toISOString().split('T')[0];
      const match = text.match(/\bday after tomorrow\b|\bparso\b/i);
      if (match) matchedPhrases.push(match[0]);
    }
    else if (/\btoday\b/i.test(text) || /\baaj\b/i.test(text)) {
      parsed.dueDate = new Date().toISOString().split('T')[0];
      const match = text.match(/\btoday\b|\baaj\b/i);
      if (match) matchedPhrases.push(match[0]);
    }
    else {
      const weekdayRegex = /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|somvar|mangalvar|budhvar|guruvar|veervar|shukravar|shanivar|ravivar)\b/i;
      const match = text.match(weekdayRegex);
      if (match) {
        const dateStr = getNextWeekday(match[1].toLowerCase());
        if (dateStr) {
          parsed.dueDate = dateStr;
          matchedPhrases.push(match[0]);
        }
      }
    }

    const hindiNumbers = {
      ek: 1, do: 2, teen: 3, chaar: 4, char: 4, paanch: 5, panch: 5, che: 6, chhah: 6, saat: 7, aath: 8, nau: 9, das: 10, gyarah: 11, barah: 12
    };

    let hour = null;
    let minute = 0;
    let isPm = false;
    let isAm = false;
    let timeMatchedText = '';

    const engTimeRegex = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i;
    const engTimeMatch = text.match(engTimeRegex);

    if (engTimeMatch) {
      hour = parseInt(engTimeMatch[1]);
      if (engTimeMatch[2]) minute = parseInt(engTimeMatch[2]);
      if (engTimeMatch[3].toLowerCase() === 'pm') isPm = true;
      if (engTimeMatch[3].toLowerCase() === 'am') isAm = true;
      timeMatchedText = engTimeMatch[0];
    } else {
      const digitBajeRegex = /(\d{1,2})\s*baje/i;
      const wordBajeRegex = /\b(ek|do|teen|chaar|char|paanch|panch|che|chhah|saat|aath|nau|das|gyarah|barah)\s*baje/i;

      const digitMatch = text.match(digitBajeRegex);
      const wordMatch = text.match(wordBajeRegex);

      if (digitMatch) {
        hour = parseInt(digitMatch[1]);
        timeMatchedText = digitMatch[0];
      } else if (wordMatch) {
        hour = hindiNumbers[wordMatch[1].toLowerCase()];
        timeMatchedText = wordMatch[0];
      }
    }

    if (hour !== null && hour >= 1 && hour <= 12) {
      if (/\b(sham|shyaam|evening|dopahar|afternoon|raat|night)\b/i.test(text)) {
        isPm = true;
        const match = text.match(/\b(sham|shyaam|evening|dopahar|afternoon|raat|night)\b/i);
        if (match) matchedPhrases.push(match[0]);
      } else if (/\b(subah|morning)\b/i.test(text)) {
        isAm = true;
        const match = text.match(/\b(subah|morning)\b/i);
        if (match) matchedPhrases.push(match[0]);
      }

      if (!isPm && !isAm) {
        if (hour === 9 || hour === 10 || hour === 11) {
          isAm = true;
        } else {
          isPm = true;
        }
      }

      let finalHour = hour;
      if (isPm && hour < 12) finalHour += 12;
      if (isAm && hour === 12) finalHour = 0;

      parsed.dueTime = `${String(finalHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      if (timeMatchedText) matchedPhrases.push(timeMatchedText);
      parsed.reminder = true;
    }

    if (/\b(remind|reminder|yaad|notification|bell)\b/i.test(text)) {
      parsed.reminder = true;
      const match = text.match(/\b(remind|reminder|yaad|notification|bell)\b/i);
      if (match) matchedPhrases.push(match[0]);
    }

    const priorityKeywords = {
      urgent: ['urgent', 'extremely urgent', 'bohot zaroori', 'bahut zaroori', 'turant'],
      high: ['high', 'important', 'zaroori', 'priority'],
      medium: ['medium', 'normal', 'theek', 'theek thaak'],
      low: ['low', 'chill', 'halka', 'easy', 'fursat']
    };

    for (const [priKey, keywords] of Object.entries(priorityKeywords)) {
      for (const keyword of keywords) {
        const regex = new RegExp(`\\b${keyword}\\b`, 'i');
        if (regex.test(text)) {
          parsed.priority = priKey;
          const match = text.match(regex);
          if (match) matchedPhrases.push(match[0]);
          break;
        }
      }
    }

    const categoryKeywords = {
      work: ['work', 'office', 'meeting', 'sprint', 'kaam', 'job', 'project', 'client', 'presentation'],
      personal: ['personal', 'home', 'ghar', 'family', 'self', 'own'],
      study: ['study', 'exam', 'book', 'class', 'course', 'padhai', 'homework', 'lecture', 'read', 'learn'],
      shopping: ['buy', 'groceries', 'market', 'shopping', 'khareedna', 'milk', 'store', 'mall', 'purchase'],
      fitness: ['gym', 'workout', 'fitness', 'run', 'exercise', 'jog', 'yoga', 'walk', 'training'],
      travel: ['travel', 'flight', 'trip', 'ticket', 'ghumna', 'hotel', 'luggage', 'booking'],
      finance: ['finance', 'money', 'bill', 'payment', 'bank', 'salary', 'paisa', 'tax', 'rent', 'fees'],
      health: ['doctor', 'health', 'appointment', 'medicine', 'checkup', 'bimar', 'hospital', 'dentist', 'clinic']
    };

    let categoryMatched = false;
    for (const [catKey, keywords] of Object.entries(categoryKeywords)) {
      for (const keyword of keywords) {
        const regex = new RegExp(`\\b${keyword}\\b`, 'i');
        if (regex.test(text)) {
          parsed.category = catKey;
          categoryMatched = true;
          const match = text.match(regex);
          if (match) matchedPhrases.push(match[0]);
          break;
        }
      }
      if (categoryMatched) break;
    }

    if (!categoryMatched && this.categories) {
      for (const cat of this.categories) {
        const regex = new RegExp(`\\b${cat.name.toLowerCase()}\\b`, 'i');
        if (regex.test(text)) {
          parsed.category = cat.id;
          const match = text.match(regex);
          if (match) matchedPhrases.push(match[0]);
          break;
        }
      }
    }

    let cleanedTitle = originalText;
    matchedPhrases.sort((a, b) => b.length - a.length);

    matchedPhrases.forEach(phrase => {
      const regex = new RegExp(phrase.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'gi');
      cleanedTitle = cleanedTitle.replace(regex, '');
    });

    const prepositions = [
      '\\bat\\b', '\\bon\\b', '\\bin\\b', '\\bto\\b', '\\bfor\\b', '\\bby\\b', '\\bwith\\b', '\\bfrom\\b', '\\bof\\b',
      '\\bko\\b', '\\bpar\\b', '\\bse\\b', '\\bke\\b', '\\bliye\\b', '\\bhai\\b', '\\bjana\\b', '\\bkarna\\b', '\\bmujhe\\b',
      '\\bneed to\\b', '\\bwant to\\b', '\\bplease\\b', '\\bmein\\b', '\\bpar\\b', '\\bki\\b'
    ];

    prepositions.forEach(prep => {
      const regex = new RegExp(prep, 'gi');
      cleanedTitle = cleanedTitle.replace(regex, '');
    });

    cleanedTitle = cleanedTitle.replace(/\s+/g, ' ').trim();
    cleanedTitle = cleanedTitle.replace(/^[^a-zA-Z0-9\u0900-\u097F]+|[^a-zA-Z0-9\u0900-\u097F]+$/g, '').trim();

    if (cleanedTitle) {
      parsed.title = cleanedTitle.charAt(0).toUpperCase() + cleanedTitle.slice(1);
    } else {
      parsed.title = "Voice Task";
    }

    return parsed;
  }

  // ==========================================================================
  // 3. State Actions (Add, Edit, Delete, Pin, Fav, Duplicate)
  // ==========================================================================

  resetInputSection() {
    this.taskTitleInput.value = '';
    this.taskDescInput.value = '';
    this.taskDueDateInput.value = '';
    this.taskDueTimeInput.value = '';
    if (this.taskReminderInput) this.taskReminderInput.checked = false;
    this.taskInputExpanded.style.display = 'none';
    this.activeColorLabel = '#3B82F6';
    this.activeEmoji = '📝';
    this.selectedEmojiDisplay.innerText = '📝';
    document.querySelectorAll('.color-options .color-dot').forEach(d => d.classList.remove('active'));
    document.querySelector('.color-options .color-dot[data-color="#3B82F6"]').classList.add('active');
  }

  handleAddTask() {
    const title = this.taskTitleInput.value.trim();
    if (!title) {
      this.showToast('Please enter a task title!', 'warning');
      return;
    }

    const newTask = {
      id: `task-${Date.now()}`,
      title: title,
      desc: this.taskDescInput.value.trim(),
      category: this.taskCategorySelect.value,
      priority: this.taskPrioritySelect.value,
      dueDate: this.taskDueDateInput.value,
      dueTime: this.taskDueTimeInput.value,
      color: this.activeColorLabel,
      emoji: this.activeEmoji,
      completed: false,
      progress: 0,
      pinned: false,
      favorite: false,
      archived: false,
      reminder: this.taskReminderInput ? this.taskReminderInput.checked : false,
      createdTime: Date.now()
    };

    this.tasks.push(newTask);
    this.saveTasks();
    this.showToast('New task added successfully!', 'success');
    this.resetInputSection();
    this.render();
  }

  handleDeleteTask(id) {
    const taskIndex = this.tasks.findIndex(t => t.id === id);
    if (taskIndex > -1) {
      const deletedTask = this.tasks[taskIndex];
      this.tasks.splice(taskIndex, 1);
      this.saveTasks();
      this.showToast('Task deleted.', 'danger', () => {
        // Undo delete logic callback
        this.tasks.splice(taskIndex, 0, deletedTask);
        this.saveTasks();
        this.showToast('Restored task!', 'success');
        this.render();
      });
      this.render();
    }
  }

  handleToggleComplete(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      task.progress = task.completed ? 100 : 0;
      this.saveTasks();
      
      if (task.completed) {
        this.showToast('Task completed! Keep it up.', 'success');
        // Confetti celebration
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } else {
        this.showToast('Task status reverted.', 'info');
      }
      this.render();
    }
  }

  handleUpdateProgress(id, progressValue) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.progress = parseInt(progressValue);
      if (task.progress === 100) {
        task.completed = true;
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      } else {
        task.completed = false;
      }
      this.saveTasks();
      this.render();
    }
  }

  handleTogglePin(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.pinned = !task.pinned;
      this.saveTasks();
      this.showToast(task.pinned ? 'Task pinned to top.' : 'Task unpinned.', 'info');
      this.render();
    }
  }

  handleToggleFavorite(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.favorite = !task.favorite;
      this.saveTasks();
      this.showToast(task.favorite ? 'Added to favorites.' : 'Removed from favorites.', 'info');
      this.render();
    }
  }

  handleToggleArchive(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.archived = !task.archived;
      this.saveTasks();
      this.showToast(task.archived ? 'Task archived.' : 'Task restored from archives.', 'success');
      this.render();
    }
  }

  handleDuplicateTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      const duplicated = {
        ...task,
        id: `task-${Date.now()}`,
        title: `${task.title} (Copy)`,
        completed: false,
        progress: 0,
        createdTime: Date.now()
      };
      this.tasks.push(duplicated);
      this.saveTasks();
      this.showToast('Task duplicated!', 'success');
      this.render();
    }
  }

  handleEditTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      // populate form in Edit Modal
      document.getElementById('editTaskId').value = task.id;
      document.getElementById('editTaskTitle').value = task.title;
      document.getElementById('editTaskDesc').value = task.desc || '';
      document.getElementById('editTaskCategory').value = task.category;
      document.getElementById('editTaskPriority').value = task.priority;
      document.getElementById('editTaskDueDate').value = task.dueDate || '';
      document.getElementById('editTaskDueTime').value = task.dueTime || '';
      
      const reminderInput = document.getElementById('editTaskReminder');
      if (reminderInput) reminderInput.checked = !!task.reminder;
      
      // select emoji
      document.getElementById('editSelectedEmojiDisplay').innerText = task.emoji || '📝';
      
      // select color
      document.querySelectorAll('#editColorOptions .color-dot').forEach(d => {
        d.classList.remove('active');
        if (d.getAttribute('data-color') === task.color) {
          d.classList.add('active');
        }
      });

      this.openModal(this.taskEditModal);
    }
  }

  handleSaveEdit() {
    const id = document.getElementById('editTaskId').value;
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      const title = document.getElementById('editTaskTitle').value.trim();
      if (!title) {
        this.showToast('Title cannot be empty!', 'warning');
        return;
      }

      task.title = title;
      task.desc = document.getElementById('editTaskDesc').value.trim();
      task.category = document.getElementById('editTaskCategory').value;
      task.priority = document.getElementById('editTaskPriority').value;
      task.dueDate = document.getElementById('editTaskDueDate').value;
      task.dueTime = document.getElementById('editTaskDueTime').value;
      task.emoji = document.getElementById('editSelectedEmojiDisplay').innerText;
      
      const reminderInput = document.getElementById('editTaskReminder');
      if (reminderInput) task.reminder = reminderInput.checked;
      
      const activeColorDot = document.querySelector('#editColorOptions .color-dot.active');
      if (activeColorDot) {
        task.color = activeColorDot.getAttribute('data-color');
      }

      this.saveTasks();
      this.closeModal(this.taskEditModal);
      this.showToast('Task updated successfully!', 'success');
      this.render();
    }
  }

  handleAddCategory() {
    const nameInput = document.getElementById('newCategoryName');
    const name = nameInput.value.trim();
    if (!name) {
      this.showToast('Please enter a category name!', 'warning');
      return;
    }

    const exists = this.categories.some(c => c.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      this.showToast('Category already exists!', 'warning');
      return;
    }

    const activeColorDot = document.querySelector('#newCategoryColors .color-dot.active');
    const color = activeColorDot ? activeColorDot.getAttribute('data-color') : '#3B82F6';

    const newId = name.toLowerCase().replace(/\s+/g, '-');
    const newCategory = {
      id: newId,
      name: name,
      color: color,
      icon: 'tag'
    };

    this.categories.push(newCategory);
    this.saveCategories();
    this.closeModal(this.customCategoryModal);
    nameInput.value = '';
    this.showToast(`Created category "${name}"`, 'success');
    this.populateCategoryDropdowns();
    this.render();
  }

  // ==========================================================================
  // 4. Modal Helpers & Toast Controller
  // ==========================================================================
  openModal(modal) {
    modal.classList.add('active');
  }

  closeModal(modal) {
    modal.classList.remove('active');
  }

  closeAllModals() {
    document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
  }

  showToast(message, type = 'info', undoCallback = null) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('data-type', type);

    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'warning') iconName = 'alert-triangle';
    if (type === 'danger') iconName = 'x-circle';

    toast.innerHTML = `
      <i data-lucide="${iconName}"></i>
      <div class="toast-message">${message}</div>
      ${undoCallback ? `<button class="btn btn-secondary btn-sm" id="toastUndoBtn" style="padding: 2px 6px; font-size: 0.65rem;">Undo</button>` : ''}
      <button class="toast-close"><i data-lucide="x"></i></button>
    `;

    container.appendChild(toast);
    lucide.createIcons();

    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
      toast.remove();
    });

    if (undoCallback) {
      const undoBtn = toast.querySelector('#toastUndoBtn');
      undoBtn.addEventListener('click', () => {
        undoCallback();
        toast.remove();
      });
    }

    // Auto remove after 4.3 seconds (matches CSS animation)
    setTimeout(() => {
      if (toast.parentNode) {
        toast.remove();
      }
    }, 4300);
  }

  updateCurrentDate() {
    const display = document.getElementById('currentDateDisplay');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    display.innerText = new Date().toLocaleDateString('en-US', options);
  }

  // ==========================================================================
  // 5. Query Filters & Sort Engines
  // ==========================================================================
  getFilteredTasks() {
    const query = this.taskSearchInput.value.toLowerCase().trim();
    
    return this.tasks.filter(t => {
      // 1. Search Query check
      const matchQuery = !query || 
        t.title.toLowerCase().includes(query) || 
        (t.desc && t.desc.toLowerCase().includes(query)) ||
        t.category.toLowerCase().includes(query);

      if (!matchQuery) return false;

      // 2. Sidebar Filters check
      if (this.currentFilter === 'all') {
        return !t.archived;
      } else if (this.currentFilter === 'today') {
        const todayStr = new Date().toISOString().split('T')[0];
        return t.dueDate === todayStr && !t.archived;
      } else if (this.currentFilter === 'pending') {
        return !t.completed && !t.archived;
      } else if (this.currentFilter === 'completed') {
        return t.completed && !t.archived;
      } else if (this.currentFilter === 'high-priority') {
        return (t.priority === 'high' || t.priority === 'urgent') && !t.archived;
      } else if (this.currentFilter === 'favorites') {
        return t.favorite && !t.archived;
      } else if (this.currentFilter === 'pinned') {
        return t.pinned && !t.archived;
      } else if (this.currentFilter === 'archived') {
        return t.archived;
      } else {
        // It must be a specific category ID filter
        return t.category === this.currentFilter && !t.archived;
      }
    });
  }

  getSortedTasks(tasksList) {
    return [...tasksList].sort((a, b) => {
      // Pinned tasks ALWAYS float to the top first, unless we are viewing archived tasks
      if (this.currentFilter !== 'archived') {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
      }

      if (this.currentSort === 'newest') {
        return b.createdTime - a.createdTime;
      } else if (this.currentSort === 'oldest') {
        return a.createdTime - b.createdTime;
      } else if (this.currentSort === 'priority') {
        const priorityWeight = { low: 1, medium: 2, high: 3, urgent: 4 };
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      } else if (this.currentSort === 'alphabetical') {
        return a.title.localeCompare(b.title);
      } else if (this.currentSort === 'duedate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(`${a.dueDate}T${a.dueTime || '00:00'}`) - new Date(`${b.dueDate}T${b.dueTime || '00:00'}`);
      } else if (this.currentSort === 'completed') {
        return (b.completed ? 1 : 0) - (a.completed ? 1 : 0);
      } else if (this.currentSort === 'pending') {
        return (a.completed ? 1 : 0) - (b.completed ? 1 : 0);
      }
      return 0;
    });
  }

  // ==========================================================================
  // 6. View Rendering Engines
  // ==========================================================================
  render() {
    this.renderSidebarCategories();
    this.populateCategoryDropdowns();
    this.updateCounters();
    this.updateBulkActionBar();

    // Toggle View Panels
    this.listGridViewPanel.style.display = 'none';
    this.kanbanViewPanel.style.display = 'none';
    this.calendarViewPanel.style.display = 'none';
    this.analyticsViewPanel.style.display = 'none';

    const filtered = this.getFilteredTasks();
    const sorted = this.getSortedTasks(filtered);

    if (this.currentView === 'list' || this.currentView === 'grid') {
      this.listGridViewPanel.style.display = 'block';
      this.renderListGrid(sorted);
    } else if (this.currentView === 'kanban') {
      this.kanbanViewPanel.style.display = 'block';
      this.renderKanban();
    } else if (this.currentView === 'calendar') {
      this.calendarViewPanel.style.display = 'block';
      this.renderCalendar();
    } else if (this.currentView === 'analytics') {
      this.analyticsViewPanel.style.display = 'block';
      this.renderAnalytics();
    }

    // Refresh icons
    lucide.createIcons();
  }

  // Draw category lists in left sidebar
  renderSidebarCategories() {
    this.sidebarCategoryList.innerHTML = '';
    
    this.categories.forEach(cat => {
      const taskCount = this.tasks.filter(t => t.category === cat.id && !t.archived).length;
      
      const li = document.createElement('li');
      li.className = `category-item ${this.currentFilter === cat.id ? 'active' : ''}`;
      li.setAttribute('data-category-id', cat.id);
      li.innerHTML = `
        <span class="category-dot-indicator" style="background-color: ${cat.color};"></span>
        <span>${cat.name}</span>
        <span class="category-count">${taskCount}</span>
      `;
      
      li.addEventListener('click', () => {
        document.querySelectorAll('.filter-list .filter-item').forEach(i => i.classList.remove('active'));
        document.querySelectorAll('.category-list .category-item').forEach(i => i.classList.remove('active'));
        li.classList.add('active');
        this.currentFilter = cat.id;
        this.render();
      });

      this.sidebarCategoryList.appendChild(li);
    });
  }

  populateCategoryDropdowns() {
    const markup = this.categories.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('');
    this.taskCategorySelect.innerHTML = markup;
    document.getElementById('editTaskCategory').innerHTML = markup;
  }

  updateCounters() {
    const total = this.tasks.filter(t => !t.archived).length;
    const completed = this.tasks.filter(t => t.completed && !t.archived).length;
    const pending = total - completed;
    
    const todayStr = new Date().toISOString().split('T')[0];
    const todayTasks = this.tasks.filter(t => t.dueDate === todayStr && !t.archived);
    const todayTotal = todayTasks.length;
    const todayRemaining = todayTasks.filter(t => !t.completed).length;

    // Stat cards values
    document.getElementById('statTotalTasks').innerText = total;
    document.getElementById('statCompletedTasks').innerText = completed;
    document.getElementById('statPendingTasks').innerText = pending;
    document.getElementById('statTodayTasks').innerText = todayTotal;

    // Mini details
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    document.getElementById('statCompletedPct').innerText = `${pct}% completion rate`;
    document.getElementById('statCompletedProgress').style.width = `${pct}%`;
    document.getElementById('statPendingCount').innerText = `${pending} remaining`;
    document.getElementById('statTodayRemaining').innerText = `${todayRemaining} remaining`;

    // Sidebar Badges
    document.getElementById('badgeAll').innerText = total;
    document.getElementById('badgeToday').innerText = todayTotal;
    document.getElementById('badgePending').innerText = pending;
    document.getElementById('badgeCompleted').innerText = completed;
    document.getElementById('badgeHigh').innerText = this.tasks.filter(t => (t.priority === 'high' || t.priority === 'urgent') && !t.archived).length;
    document.getElementById('badgeFavorites').innerText = this.tasks.filter(t => t.favorite && !t.archived).length;
    document.getElementById('badgePinned').innerText = this.tasks.filter(t => t.pinned && !t.archived).length;
    document.getElementById('badgeArchived').innerText = this.tasks.filter(t => t.archived).length;

    // Sidebar circular progress ring
    const ringPercent = document.getElementById('dailyProgressRingPercent');
    const ring = document.getElementById('dailyProgressRing');
    
    const todayPct = todayTotal > 0 ? Math.round(((todayTotal - todayRemaining) / todayTotal) * 100) : 0;
    ringPercent.innerText = `${todayPct}%`;
    
    const radius = ring.r.baseVal.value;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (todayPct / 100) * circumference;
    ring.style.strokeDashoffset = offset;
  }

  // ==========================================================================
  // 7. Render List and Grid Views
  // ==========================================================================
  renderListGrid(tasks) {
    // Layout class
    this.tasksListGridContainer.className = `tasks-container ${this.currentView}-layout`;
    this.tasksListGridContainer.innerHTML = '';

    if (tasks.length === 0) {
      this.emptyStateContainer.style.display = 'flex';
      this.tasksListGridContainer.style.display = 'none';
      return;
    }

    this.emptyStateContainer.style.display = 'none';
    this.tasksListGridContainer.style.display = this.currentView === 'list' ? 'flex' : 'grid';

    tasks.forEach(task => {
      const card = this.createTaskCard(task);
      this.tasksListGridContainer.appendChild(card);
    });

    this.setupDragAndDropReordering();
  }

  renderTaskCardsOnly() {
    // Utility function to quickly re-render card states (e.g. checked items for bulk select)
    document.querySelectorAll('.task-card').forEach(cardEl => {
      const id = cardEl.getAttribute('data-task-id');
      const checkbox = cardEl.querySelector('.checkbox-custom');
      
      if (this.selectedTaskIds.has(id)) {
        checkbox.classList.add('checked');
      } else {
        const task = this.tasks.find(t => t.id === id);
        if (task && !task.completed) {
          checkbox.classList.remove('checked');
        }
      }
    });
  }

  createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card ${task.completed ? 'completed' : ''}`;
    card.setAttribute('data-task-id', task.id);
    card.setAttribute('draggable', 'true');
    card.style.setProperty('--task-label-color', task.color);

    const isSelected = this.selectedTaskIds.has(task.id);
    const categoryInfo = this.categories.find(c => c.id === task.category) || { name: task.category, color: '#334155' };
    
    // Check if task is overdue
    let isOverdue = false;
    if (task.dueDate && !task.completed) {
      const todayStr = new Date().toISOString().split('T')[0];
      if (task.dueDate < todayStr) isOverdue = true;
    }

    // Formatting date
    let dateStr = '';
    if (task.dueDate) {
      const parts = task.dueDate.split('-');
      const d = new Date(parts[0], parts[1]-1, parts[2]);
      dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    card.innerHTML = `
      <div class="task-card-main">
        <div class="task-card-checkbox-wrapper">
          <div class="checkbox-custom ${task.completed || isSelected ? 'checked' : ''}" data-action="complete">
            <i data-lucide="check"></i>
          </div>
        </div>
        <div class="task-card-info" data-action="open-edit">
          <div class="task-card-title-row">
            ${task.emoji ? `<span class="task-emoji">${task.emoji}</span>` : ''}
            <span class="task-title-text">${task.title}</span>
            <div class="task-indicators">
              ${task.pinned ? `<i data-lucide="pin" class="indicator-icon"></i>` : ''}
              ${task.favorite ? `<i data-lucide="heart" class="indicator-icon heart"></i>` : ''}
              ${task.reminder ? `<i data-lucide="bell" class="indicator-icon reminder-icon" title="Reminder Active"></i>` : ''}
            </div>
          </div>
          ${task.desc ? `<p class="task-desc-text">${task.desc}</p>` : ''}
          
          <!-- Progress slider (Interactive) -->
          <div class="task-progress-slider-container">
            <div class="task-progress-label">
              <span>Progress</span>
              <span>${task.progress || 0}%</span>
            </div>
            <div class="task-progress-track">
              <div class="task-progress-bar-fill" style="width: ${task.progress || 0}%;"></div>
            </div>
            <!-- Hidden input range overlay for hover styling -->
            <input type="range" class="task-progress-range-input" min="0" max="100" value="${task.progress || 0}" style="opacity:0; height:0; position:absolute;" data-action="range-slider">
          </div>
        </div>
      </div>

      <div class="task-card-meta">
        <div class="meta-left">
          <span class="badge badge-priority-${task.priority}">
            <i data-lucide="flag"></i> ${task.priority}
          </span>
          <span class="badge badge-category" style="border-color: ${categoryInfo.color}; color: ${categoryInfo.color}; background-color: ${categoryInfo.color}15">
            ${categoryInfo.name}
          </span>
          ${task.dueDate ? `
            <span class="badge badge-due-date ${isOverdue ? 'overdue' : ''}">
              <i data-lucide="calendar"></i> ${dateStr} ${task.dueTime ? `@ ${task.dueTime}` : ''}
            </span>
          ` : ''}
          <span class="created-time">Added ${this.formatTimeAgo(task.createdTime)}</span>
        </div>
        
        <div class="meta-right">
          <button class="card-action-btn ${task.pinned ? 'active' : ''} btn-pin" data-action="pin" title="Pin Task">
            <i data-lucide="pin"></i>
          </button>
          <button class="card-action-btn ${task.favorite ? 'active' : ''} btn-favorite" data-action="favorite" title="Favorite Task">
            <i data-lucide="heart"></i>
          </button>
          <button class="card-action-btn" data-action="duplicate" title="Duplicate Task">
            <i data-lucide="copy"></i>
          </button>
          <button class="card-action-btn" data-action="share" title="Copy Text / Details">
            <i data-lucide="share-2"></i>
          </button>
          <button class="card-action-btn" data-action="edit" title="Edit Task">
            <i data-lucide="edit-3"></i>
          </button>
          <button class="card-action-btn btn-delete" data-action="delete" title="Delete Task">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </div>
    `;

    // Intercept click on interactive components
    card.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;

      const action = target.getAttribute('data-action');
      e.stopPropagation();

      switch (action) {
        case 'complete':
          // If bulk action bar is open, toggle select instead of complete
          if (this.selectedTaskIds.size > 0) {
            this.toggleBulkSelection(task.id);
          } else {
            this.handleToggleComplete(task.id);
          }
          break;
        case 'pin':
          this.handleTogglePin(task.id);
          break;
        case 'favorite':
          this.handleToggleFavorite(task.id);
          break;
        case 'duplicate':
          this.handleDuplicateTask(task.id);
          break;
        case 'edit':
        case 'open-edit':
          this.handleEditTask(task.id);
          break;
        case 'delete':
          this.handleDeleteTask(task.id);
          break;
        case 'share':
          this.handleShareTask(task);
          break;
      }
    });

    // Handle double click for bulk selection
    card.addEventListener('dblclick', () => {
      this.toggleBulkSelection(task.id);
    });

    // Custom progress bar range adjuster triggers (on click/drag over the slider container)
    const sliderContainer = card.querySelector('.task-progress-slider-container');
    sliderContainer.addEventListener('mousedown', (e) => {
      const rect = sliderContainer.querySelector('.task-progress-track').getBoundingClientRect();
      const updateVal = (clientX) => {
        let pct = Math.round(((clientX - rect.left) / rect.width) * 100);
        pct = Math.max(0, Math.min(100, pct));
        
        // Snap to steps of 5 for satisfying drag
        pct = Math.round(pct / 5) * 5;
        this.handleUpdateProgress(task.id, pct);
      };
      
      updateVal(e.clientX);

      const onMouseMove = (moveEvent) => {
        updateVal(moveEvent.clientX);
      };

      const onMouseUp = () => {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      };

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    });

    return card;
  }

  toggleBulkSelection(id) {
    if (this.selectedTaskIds.has(id)) {
      this.selectedTaskIds.delete(id);
    } else {
      this.selectedTaskIds.add(id);
    }
    this.updateBulkActionBar();
    this.renderTaskCardsOnly();
  }

  updateBulkActionBar() {
    const bar = document.getElementById('bulkActionBar');
    const label = document.getElementById('bulkSelectedCount');
    const selectAllCheck = document.getElementById('bulkSelectAllCheckbox');
    
    const count = this.selectedTaskIds.size;
    if (count > 0) {
      bar.style.display = 'flex';
      label.innerText = `${count} tasks selected`;
      
      const filteredCount = this.getFilteredTasks().length;
      selectAllCheck.checked = count === filteredCount;
    } else {
      bar.style.display = 'none';
      selectAllCheck.checked = false;
    }
  }

  handleShareTask(task) {
    const detail = `[${task.priority.toUpperCase()}] ${task.title} - Due: ${task.dueDate || 'N/A'}. Details: ${task.desc || 'No description.'}`;
    navigator.clipboard.writeText(detail).then(() => {
      this.showToast('Task details copied to clipboard!', 'success');
    }).catch(err => {
      console.error('Could not copy text: ', err);
      this.showToast('Failed to copy task.', 'danger');
    });
  }

  formatTimeAgo(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) return interval === 1 ? '1 year ago' : `${interval} years ago`;
    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) return interval === 1 ? '1 month ago' : `${interval} months ago`;
    interval = Math.floor(seconds / 86400);
    if (interval >= 1) return interval === 1 ? '1 day ago' : `${interval} days ago`;
    interval = Math.floor(seconds / 3600);
    if (interval >= 1) return interval === 1 ? '1 hour ago' : `${interval} hours ago`;
    interval = Math.floor(seconds / 60);
    if (interval >= 1) return interval === 1 ? '1 minute ago' : `${interval} minutes ago`;
    return 'just now';
  }

  // ==========================================================================
  // 8. Drag and Drop Layouts (List Reorder & Kanban status drops)
  // ==========================================================================
  setupDragAndDropReordering() {
    const cards = this.tasksListGridContainer.querySelectorAll('.task-card');
    
    cards.forEach(card => {
      card.addEventListener('dragstart', (e) => {
        card.classList.add('dragging');
        e.dataTransfer.setData('text/plain', card.getAttribute('data-task-id'));
      });

      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
      });
    });

    this.tasksListGridContainer.addEventListener('dragover', (e) => {
      e.preventDefault();
      const draggingCard = this.tasksListGridContainer.querySelector('.dragging');
      if (!draggingCard) return;

      const siblings = [...this.tasksListGridContainer.querySelectorAll('.task-card:not(.dragging)')];
      const nextSibling = siblings.find(sibling => {
        const box = sibling.getBoundingClientRect();
        if (this.currentView === 'list') {
          return e.clientY <= box.top + box.height / 2;
        } else {
          // grid view: standard geometric calculations
          return e.clientX <= box.left + box.width / 2 && e.clientY <= box.bottom;
        }
      });

      this.tasksListGridContainer.insertBefore(draggingCard, nextSibling);
    });

    this.tasksListGridContainer.addEventListener('drop', (e) => {
      e.preventDefault();
      // Commit the new position of elements to state array
      const newOrderedIds = [...this.tasksListGridContainer.querySelectorAll('.task-card')].map(c => c.getAttribute('data-task-id'));
      
      const newTasks = [];
      newOrderedIds.forEach(id => {
        const t = this.tasks.find(x => x.id === id);
        if (t) newTasks.push(t);
      });

      // Add back other tasks that were filtered out
      this.tasks.forEach(t => {
        if (!newOrderedIds.includes(t.id)) {
          newTasks.push(t);
        }
      });

      this.tasks = newTasks;
      this.saveTasks();
      this.updateCounters();
    });
  }

  // ==========================================================================
  // 9. Kanban Board View Controller
  // ==========================================================================
  renderKanban() {
    this.kanbanTodoContainer.innerHTML = '';
    this.kanbanProgressContainer.innerHTML = '';
    this.kanbanCompletedContainer.innerHTML = '';

    const filtered = this.getFilteredTasks();

    const todoTasks = filtered.filter(t => !t.completed && t.progress === 0);
    const progressTasks = filtered.filter(t => !t.completed && t.progress > 0);
    const completedTasks = filtered.filter(t => t.completed);

    document.getElementById('kanbanCountTodo').innerText = todoTasks.length;
    document.getElementById('kanbanCountProgress').innerText = progressTasks.length;
    document.getElementById('kanbanCountCompleted').innerText = completedTasks.length;

    todoTasks.forEach(t => this.kanbanTodoContainer.appendChild(this.createKanbanCard(t)));
    progressTasks.forEach(t => this.kanbanProgressContainer.appendChild(this.createKanbanCard(t)));
    completedTasks.forEach(t => this.kanbanCompletedContainer.appendChild(this.createKanbanCard(t)));

    // Drag and drop setup for Kanban columns
    document.querySelectorAll('.kanban-cards-container').forEach(column => {
      column.addEventListener('dragover', (e) => {
        e.preventDefault();
        column.style.backgroundColor = 'rgba(59, 130, 246, 0.05)';
      });

      column.addEventListener('dragleave', () => {
        column.style.backgroundColor = '';
      });

      column.addEventListener('drop', (e) => {
        column.style.backgroundColor = '';
        const taskId = e.dataTransfer.getData('text/plain');
        const task = this.tasks.find(t => t.id === taskId);
        
        if (task) {
          const colId = column.id;
          if (colId === 'kanbanTodoContainer') {
            task.completed = false;
            task.progress = 0;
          } else if (colId === 'kanbanProgressContainer') {
            task.completed = false;
            if (task.progress === 0 || task.progress === 100) task.progress = 50;
          } else if (colId === 'kanbanCompletedContainer') {
            task.completed = true;
            task.progress = 100;
            confetti({ particleCount: 100, spread: 60, origin: { y: 0.6 } });
            this.showToast('Task completed!', 'success');
          }
          this.saveTasks();
          this.render();
        }
      });
    });
  }

  createKanbanCard(task) {
    const card = document.createElement('div');
    card.className = `task-card ${task.completed ? 'completed' : ''}`;
    card.setAttribute('data-task-id', task.id);
    card.setAttribute('draggable', 'true');
    card.style.setProperty('--task-label-color', task.color);

    const categoryInfo = this.categories.find(c => c.id === task.category) || { name: task.category, color: '#334155' };

    card.innerHTML = `
      <div class="task-card-main" style="gap: 8px;">
        <span class="task-emoji">${task.emoji || '📝'}</span>
        <div class="task-card-info">
          <span class="task-title-text" style="font-size: 0.85rem;">${task.title}</span>
        </div>
      </div>
      <div class="task-card-meta" style="border: none; padding-top: 0; margin-top: 0;">
        <span class="badge badge-priority-${task.priority}" style="font-size: 0.65rem;">
          ${task.priority}
        </span>
        <span class="badge badge-category" style="font-size: 0.65rem; border-color: ${categoryInfo.color}; color: ${categoryInfo.color}; background-color: ${categoryInfo.color}15">
          ${categoryInfo.name}
        </span>
      </div>
    `;

    card.addEventListener('dragstart', (e) => {
      card.classList.add('dragging');
      e.dataTransfer.setData('text/plain', card.getAttribute('data-task-id'));
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
    });

    card.addEventListener('click', () => {
      this.handleEditTask(task.id);
    });

    return card;
  }

  // ==========================================================================
  // 10. Calendar View Controller
  // ==========================================================================
  renderCalendar() {
    this.calendarGrid.innerHTML = '';
    const date = this.calendarCurrentDate;
    const year = date.getFullYear();
    const month = date.getMonth();

    const monthNames = [
      "January", "February", "March", "April", "May", "June", 
      "July", "August", "September", "October", "November", "December"
    ];
    this.calendarMonthYearDisplay.innerText = `${monthNames[month]} ${year}`;

    // Get first day of month and total days
    const firstDayIndex = new Date(year, month, 1).getDay();
    const lastDay = new Date(year, month + 1, 0).getDate();
    const prevLastDay = new Date(year, month, 0).getDate();

    // Fill previous month cells
    for (let x = firstDayIndex; x > 0; x--) {
      const day = prevLastDay - x + 1;
      const cell = this.createCalendarDayCell(year, month - 1, day, true);
      this.calendarGrid.appendChild(cell);
    }

    // Fill current month cells
    for (let i = 1; i <= lastDay; i++) {
      const cell = this.createCalendarDayCell(year, month, i, false);
      this.calendarGrid.appendChild(cell);
    }

    // Fill next month cells to complete grid (total 42 cells)
    const totalCellsSoFar = firstDayIndex + lastDay;
    const nextDays = 42 - totalCellsSoFar;
    for (let j = 1; j <= nextDays; j++) {
      const cell = this.createCalendarDayCell(year, month + 1, j, true);
      this.calendarGrid.appendChild(cell);
    }
  }

  createCalendarDayCell(year, month, day, isInactive) {
    // Construct Date strings correctly
    const cellDate = new Date(year, month, day);
    const dateStr = cellDate.toISOString().split('T')[0];

    const cell = document.createElement('div');
    cell.className = `calendar-day-cell ${isInactive ? 'inactive' : ''}`;
    
    // Check if today
    const todayStr = new Date().toISOString().split('T')[0];
    if (dateStr === todayStr) {
      cell.classList.add('today');
    }

    cell.innerHTML = `
      <span class="calendar-day-number">${day}</span>
      <div class="calendar-tasks-list"></div>
    `;

    const tasksListContainer = cell.querySelector('.calendar-tasks-list');
    
    // Find tasks matching this due date
    const dayTasks = this.tasks.filter(t => t.dueDate === dateStr && !t.archived);
    dayTasks.forEach(task => {
      const item = document.createElement('div');
      item.className = `calendar-task-item ${task.completed ? 'completed' : ''}`;
      item.style.setProperty('--task-label-color', task.color);
      item.innerText = `${task.emoji || '📝'} ${task.title}`;
      item.title = task.title;

      item.addEventListener('click', (e) => {
        e.stopPropagation();
        this.handleEditTask(task.id);
      });

      tasksListContainer.appendChild(item);
    });

    // Support dropping tasks into calendar cells to change due date
    cell.addEventListener('dragover', (e) => {
      e.preventDefault();
      cell.style.backgroundColor = 'rgba(59, 130, 246, 0.1)';
    });

    cell.addEventListener('dragleave', () => {
      cell.style.backgroundColor = '';
    });

    cell.addEventListener('drop', (e) => {
      cell.style.backgroundColor = '';
      const taskId = e.dataTransfer.getData('text/plain');
      const task = this.tasks.find(t => t.id === taskId);
      
      if (task) {
        task.dueDate = dateStr;
        this.saveTasks();
        this.render();
        this.showToast(`Rescheduled task to ${dateStr}`, 'success');
      }
    });

    return cell;
  }

  // ==========================================================================
  // 11. Analytics Chart.js Visualizations
  // ==========================================================================
  renderAnalytics() {
    const ctxTrend = document.getElementById('productivityTrendChart').getContext('2d');
    const ctxStatus = document.getElementById('statusBreakdownChart').getContext('2d');
    const ctxCategory = document.getElementById('categoryBreakdownChart').getContext('2d');
    const ctxPriority = document.getElementById('priorityBreakdownChart').getContext('2d');

    const total = this.tasks.filter(t => !t.archived).length;
    const completed = this.tasks.filter(t => t.completed && !t.archived).length;
    const pending = total - completed;

    // Destroy existing charts to reload clean configurations
    Object.values(this.charts).forEach(c => {
      if (c) c.destroy();
    });

    const isDark = this.theme === 'dark';
    const gridColor = isDark ? '#334155' : '#E2E8F0';
    const textColor = isDark ? '#CBD5E1' : '#334155';

    // 1. Status Doughnut Chart
    this.charts.status = new Chart(ctxStatus, {
      type: 'doughnut',
      data: {
        labels: ['Completed', 'Pending'],
        datasets: [{
          data: [completed, pending],
          backgroundColor: ['#22C55E', '#F59E0B'],
          borderColor: isDark ? '#1E293B' : '#FFFFFF',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: textColor, font: { family: 'Inter' } }
          }
        }
      }
    });

    // 2. Category Pie Chart
    const categoriesData = {};
    this.categories.forEach(c => categoriesData[c.name] = { count: 0, color: c.color });
    this.tasks.filter(t => !t.archived).forEach(t => {
      const cat = this.categories.find(c => c.id === t.category);
      if (cat) {
        categoriesData[cat.name].count += 1;
      }
    });

    const catLabels = Object.keys(categoriesData).filter(k => categoriesData[k].count > 0);
    const catCounts = catLabels.map(k => categoriesData[k].count);
    const catColors = catLabels.map(k => categoriesData[k].color);

    this.charts.category = new Chart(ctxCategory, {
      type: 'pie',
      data: {
        labels: catLabels.length ? catLabels : ['No tasks'],
        datasets: [{
          data: catCounts.length ? catCounts : [1],
          backgroundColor: catColors.length ? catColors : ['#64748B'],
          borderColor: isDark ? '#1E293B' : '#FFFFFF',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: textColor, font: { family: 'Inter' } }
          }
        }
      }
    });

    // 3. Priority Bar Chart
    const priorityData = { low: 0, medium: 0, high: 0, urgent: 0 };
    this.tasks.filter(t => !t.archived).forEach(t => {
      if (priorityData[t.priority] !== undefined) {
        priorityData[t.priority] += 1;
      }
    });

    this.charts.priority = new Chart(ctxPriority, {
      type: 'bar',
      data: {
        labels: ['Low', 'Medium', 'High', 'Urgent'],
        datasets: [{
          label: 'Tasks Count',
          data: [priorityData.low, priorityData.medium, priorityData.high, priorityData.urgent],
          backgroundColor: ['#3B82F6', '#22C55E', '#F59E0B', '#EF4444'],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor } },
          y: { grid: { color: gridColor }, ticks: { color: textColor, stepSize: 1 } }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });

    // 4. Productivity Trend Line Chart (Last 7 days completion)
    const trendLabels = [];
    const trendData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      trendLabels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
      
      const dateStr = d.toISOString().split('T')[0];
      const completedOnDay = this.tasks.filter(t => t.completed && t.dueDate === dateStr).length;
      trendData.push(completedOnDay);
    }

    this.charts.trend = new Chart(ctxTrend, {
      type: 'line',
      data: {
        labels: trendLabels,
        datasets: [{
          label: 'Tasks Completed',
          data: trendData,
          borderColor: '#8B5CF6',
          backgroundColor: 'rgba(139, 92, 246, 0.15)',
          fill: true,
          tension: 0.4,
          borderWidth: 3,
          pointBackgroundColor: '#3B82F6',
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { color: gridColor }, ticks: { color: textColor } },
          y: { grid: { color: gridColor }, ticks: { color: textColor, stepSize: 1 } }
        },
        plugins: {
          legend: {
            labels: { color: textColor }
          }
        }
      }
    });

    // Render Weekly Summary Analytics Text Card
    const weeklyGoalPct = total > 0 ? Math.round((completed / total) * 100) : 0;
    document.getElementById('weeklyGoalPercent').innerText = `${weeklyGoalPct}%`;
    document.getElementById('weeklyGoalProgressFill').style.width = `${weeklyGoalPct}%`;
    
    document.getElementById('summaryCompletedCount').innerText = completed;
    document.getElementById('summaryCreatedCount').innerText = total;
    
    const todayStr = new Date().toISOString().split('T')[0];
    const overdueCount = this.tasks.filter(t => !t.completed && t.dueDate && t.dueDate < todayStr).length;
    document.getElementById('summaryOverdueCount').innerText = overdueCount;
  }

  // ==========================================================================
  // 12. File Systems (Import, Export, PDF Builder)
  // ==========================================================================
  handleExportJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.tasks, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `zenith_tasks_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    this.showToast('Tasks JSON exported successfully!', 'success');
  }

  handleImportJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedTasks = JSON.parse(e.target.result);
        if (Array.isArray(importedTasks)) {
          // Basic verification of object schema
          const valid = importedTasks.every(t => t.id && t.title);
          if (valid) {
            this.tasks = importedTasks;
            this.saveTasks();
            this.showToast('Successfully imported backup JSON!', 'success');
            this.render();
          } else {
            this.showToast('Invalid JSON file format.', 'danger');
          }
        }
      } catch (err) {
        console.error(err);
        this.showToast('Could not read JSON backup file.', 'danger');
      }
    };
    reader.readAsText(file);
  }

  handleDownloadPDF() {
    // Generate clean DOM report container specifically for html2pdf content rendering
    const reportEl = document.createElement('div');
    reportEl.style.padding = '40px';
    reportEl.style.fontFamily = 'Inter, sans-serif';
    reportEl.style.color = '#000000';
    reportEl.style.backgroundColor = '#FFFFFF';

    const completed = this.tasks.filter(t => t.completed).length;
    const total = this.tasks.length;

    reportEl.innerHTML = `
      <h1 style="font-size: 24px; font-weight: 700; margin-bottom: 5px; color: #1E293B;">ZenithTask Summary Report</h1>
      <p style="font-size: 12px; color: #64748B; margin-bottom: 24px;">Generated on: ${new Date().toLocaleString()}</p>
      
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 30px;">
        <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: #64748B; text-transform: uppercase;">Total Tasks</div>
          <div style="font-size: 20px; font-weight: 700; color: #0F172A;">${total}</div>
        </div>
        <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: #64748B; text-transform: uppercase;">Completed</div>
          <div style="font-size: 20px; font-weight: 700; color: #22C55E;">${completed}</div>
        </div>
        <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; padding: 12px; border-radius: 8px;">
          <div style="font-size: 11px; color: #64748B; text-transform: uppercase;">Pending</div>
          <div style="font-size: 20px; font-weight: 700; color: #F59E0B;">${total - completed}</div>
        </div>
      </div>

      <h2 style="font-size: 16px; margin-bottom: 12px; border-bottom: 2px solid #E2E8F0; padding-bottom: 6px; color: #0F172A;">Tasks Directory</h2>
      <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 13px;">
        <thead>
          <tr style="background-color: #F1F5F9; border-bottom: 1px solid #CBD5E1;">
            <th style="padding: 8px;">Task Title</th>
            <th style="padding: 8px;">Category</th>
            <th style="padding: 8px;">Priority</th>
            <th style="padding: 8px;">Status</th>
            <th style="padding: 8px;">Due Date</th>
          </tr>
        </thead>
        <tbody>
          ${this.tasks.map(t => `
            <tr style="border-bottom: 1px solid #E2E8F0;">
              <td style="padding: 10px 8px; font-weight: 600; color: #1E293B;">${t.emoji || ''} ${t.title}</td>
              <td style="padding: 10px 8px;">${t.category}</td>
              <td style="padding: 10px 8px; text-transform: capitalize;">${t.priority}</td>
              <td style="padding: 10px 8px; font-weight: 600; color: ${t.completed ? '#22C55E' : '#F59E0B'}">${t.completed ? 'Completed' : 'Pending'}</td>
              <td style="padding: 10px 8px; color: #64748B;">${t.dueDate || 'N/A'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    const opt = {
      margin: 10,
      filename: `zenithtask_summary_${Date.now()}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    this.showToast('Generating PDF file. Please wait...', 'info');
    
    html2pdf().from(reportEl).set(opt).save().then(() => {
      this.showToast('PDF downloaded successfully!', 'success');
    }).catch(err => {
      console.error(err);
      this.showToast('Failed to export PDF file.', 'danger');
    });
  }
}

// Instantiate Todo Engine once DOM completes loading
window.addEventListener('DOMContentLoaded', () => {
  window.todoAppInstance = new TodoApp();
});
