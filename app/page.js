"use client";

import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import ProjectsPage, { ProjectIcon } from "./ProjectsPage";
import {
  Send, User, Bot, ArrowUp, AudioLines, Loader2, Copy, Check, Smile,
  PlusCircle, Download, Square, ArrowDown,
  Mic, RefreshCw, Edit2, SquarePen, Equal, Volume2, VolumeX, ChevronDown, ChevronUp, Clock,
  ThumbsUp, ThumbsDown, Printer, Zap, Code, PenTool, Lightbulb,
  Settings, Sun, Moon, X, PanelLeftClose, PanelLeft, MessageSquare, Trash2, Paperclip,
  Search, Pencil, Share, Forward, Share2, Bookmark, Compass, Folder, Archive, Activity, Database, Globe,
  Shield, FolderKanban, Sparkles, List, ChevronLeft, ChevronRight, ShieldCheck,
  VenetianMask, Pin, MoreHorizontal, MoreVertical, CalendarClock, AtSign, TriangleAlert, Ghost,
  Terminal, BrainCircuit, SearchCheck, FileClock, Link, Plus, Telescope, Image, Fingerprint, Lock,
  Bell, Grid, CreditCard, HardDrive, Users, UserPlus, Key, FolderPlus, Link2, Link2Off, Type, LogOut,
  FileText, FileCode, FileSpreadsheet, Camera, Palette, Info
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus, vs } from "react-syntax-highlighter/dist/esm/styles/prism";
import TextareaAutosize from "react-textarea-autosize";

const isCasualGreeting = (text) => {
  if (!text) return true;
  const cleaned = text.trim().toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  if (cleaned.length <= 2) return true;
  const greetingPattern = /^(hi|hey|hello|yo|sup|hiya|howdy|hola|good\s*(morning|afternoon|evening|day|night)|whats\s*up|wassup|greetings)(\s+(bro|man|dude|there|mate|friend|davora|bot|ai|guys|all))?$/i;
  if (greetingPattern.test(cleaned)) return true;
  const casualPhrases = [
    'how are you', 'how r u', 'how are you doing', 'how is it going', 'hows it going',
    'whats up', 'what is up', 'who are you', 'test', 'testing', 'hi bro', 'hey bro',
    'hello bro', 'yo bro', 'sup bro', 'good morning', 'good evening', 'good day',
    'casual greeting', 'casual chat', 'general chat', 'new conversation'
  ];
  return casualPhrases.includes(cleaned);
};

export default function Davora() {
  const router = useRouter();

  // Session Management (Sidebar)
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const activeSessionIdRef = useRef(null);
  const sessionScrollPositions = useRef({}); // { [sessionId]: scrollTop } — remembered while the app stays open
  const prevActiveSessionIdRef = useRef(undefined); // used to tell a session switch apart from a same-session update
  const sessionsRef = useRef([]);
  const scrollTimeoutRef = useRef(null); // debounce for ChatGPT-style scroll arrow
  const [sidebarOpen, setSidebarOpen] = useState(false); // Start closed on mobile to prevent blocking
  const [searchQuery, setSearchQuery] = useState("");
  const [renamingId, setRenamingId] = useState(null);
  const [renameInput, setRenameInput] = useState("");
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [isTemporary, setIsTemporary] = useState(false);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [selectedModel, setSelectedModel] = useState("Davora 3.2 Pro");
  const [showPlusMenu, setShowPlusMenu] = useState(false);

  // Find in Chat states
  const [showFindInChat, setShowFindInChat] = useState(false);
  const [findQuery, setFindQuery] = useState("");
  const [currentFindIndex, setCurrentFindIndex] = useState(0);
  const findInputRef = useRef(null);

  // Input & UI States
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [inputMode, setInputMode] = useState("instant");
  const [thinkingText, setThinkingText] = useState("Thinking...");
  const [copiedId, setCopiedId] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [activeLightboxImg, setActiveLightboxImg] = useState(null);
  const [expandedUserMsgIds, setExpandedUserMsgIds] = useState([]);
  const [activeUserToolbarId, setActiveUserToolbarId] = useState(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimeoutRef = useRef(null);
  const [openMoreMenuId, setOpenMoreMenuId] = useState(null);
  const [showActiveChatMenu, setShowActiveChatMenu] = useState(false);
  const [projectSectionOpen, setProjectSectionOpen] = useState(false); // "Add to project" popover open
  const [projectPopoverTop, setProjectPopoverTop] = useState(0);
  const projectRowRef = useRef(null);
  const [archivedSessionIds, setArchivedSessionIds] = useState([]);
  const [longPressMessageId, setLongPressMessageId] = useState(null);
  const touchTimerRef = useRef(null);
  const touchStartRef = useRef({ x: 0, y: 0 });
  const sidebarTouchStartRef = useRef({ x: 0, y: 0 });
  const [pinnedSessionIds, setPinnedSessionIds] = useState([]);
  const [lockedSessionIds, setLockedSessionIds] = useState([]);
  const unlockedThisSessionRef = useRef(new Set());
  const [isAppLocked, setIsAppLocked] = useState(false);
  const isBiometricVerifyingRef = useRef(false);
  const lastHiddenTimeRef = useRef(0);

  // Voice, Edit, TTS, and Rating states
  const [isListening, setIsListening] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editInput, setEditInput] = useState("");
  const [speakingId, setSpeakingId] = useState(null);
  const [ratings, setRatings] = useState({});
  const [feedbackToastId, setFeedbackToastId] = useState(null); // message whose card is visible
  const [thumbFillId, setThumbFillId] = useState(null); // message whose thumb is shown solid
  const feedbackDelayTimeoutRef = useRef(null); // waits before the card appears
  const feedbackToastTimeoutRef = useRef(null); // hides the card once it has been shown
  const feedbackThumbResetRef = useRef(null); // returns the thumb to its outline, just after the card leaves

  // Settings & Preferences
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState('Personalization');
  const [mobileSettingsView, setMobileSettingsView] = useState('menu');
  const [settingsSearchQuery, setSettingsSearchQuery] = useState('');
  const [settingsAppearanceOpen, setSettingsAppearanceOpen] = useState(false);
  const [settingsAccentOpen, setSettingsAccentOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [changeOldPassword, setChangeOldPassword] = useState("");
  const [changeNewPassword, setChangeNewPassword] = useState("");
  const [changePasswordStatus, setChangePasswordStatus] = useState("idle");
  const [changePasswordMessage, setChangePasswordMessage] = useState("");
  const [deleteAccountPassword, setDeleteAccountPassword] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [personalizationOpenMenu, setPersonalizationOpenMenu] = useState(null);
  const [prefs, setPrefs] = useState({
    theme: 'dark',
    fontSize: 'medium',
    sendOnEnter: true,
    customInstructions: "",
    baseStyle: "Default",
    characteristicsWarm: "Default",
    characteristicsEnthusiastic: "Default",
    characteristicsHeaders: "Default",
    characteristicsEmoji: "Default",
    fastAnswers: true,
    nickname: "",
    occupation: "",
    aboutYou: "",
    referenceMemories: true,
    referenceHistory: true,
    strictMarkdown: false,
    pushNotifications: true,
    emailNotifications: false,
    voiceProfile: "Alloy",
    autoReadAloud: false,
    nsfwFilter: true,
    safeSearch: true,
    requirePin: false,
    strictTimeLimits: false,
    recoveryEmail: "",
    profilePictureUrl: ""
  });
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [profileDraftName, setProfileDraftName] = useState("");
  const [profileDraftUsername, setProfileDraftUsername] = useState("");
  const profileSheetDragRef = useRef(null);

  // Allow a downward touch gesture from the sheet itself to dismiss it.
  const handleProfileSheetTouchStart = (event) => {
    if (event.touches.length !== 1) return;
    const touch = event.touches[0];
    const sheet = event.currentTarget;
    profileSheetDragRef.current = {
      startY: touch.clientY,
      lastY: touch.clientY,
      lastTime: performance.now(),
      velocityY: 0,
      currentY: 0,
      sheet,
      dragging: false,
      rafId: 0
    };
  };

  const handleProfileSheetTouchMove = (event) => {
    const drag = profileSheetDragRef.current;
    if (!drag || event.touches.length !== 1) return;
    const touch = event.touches[0];
    const deltaY = touch.clientY - drag.startY;
    if (!drag.dragging) {
      if (deltaY < 8) return;
      // Let normal content scrolling work until it reaches the top.
      if (drag.sheet.scrollTop > 0) return;
      drag.dragging = true;
      drag.sheet.style.transition = 'none';
      drag.sheet.style.willChange = 'transform';
    }
    if (event.cancelable) event.preventDefault();

    const now = performance.now();
    drag.velocityY = (touch.clientY - drag.lastY) / Math.max(1, now - drag.lastTime);
    drag.lastY = touch.clientY;
    drag.lastTime = now;
    drag.currentY = Math.max(0, deltaY);

    if (!drag.rafId) {
      drag.rafId = requestAnimationFrame(() => {
        const active = profileSheetDragRef.current;
        if (!active) return;
        active.rafId = 0;
        active.sheet.style.transform = `translate3d(0, ${active.currentY}px, 0)`;
      });
    }
  };

  const handleProfileSheetTouchEnd = (event) => {
    const drag = profileSheetDragRef.current;
    if (!drag) return;
    if (drag.rafId) cancelAnimationFrame(drag.rafId);
    profileSheetDragRef.current = null;
    if (!drag.dragging) return;

    const endTouch = event.changedTouches?.[0];
    const distance = Math.max(0, (endTouch?.clientY ?? drag.lastY) - drag.startY);
    const shouldDismiss = distance > 120 || (distance > 28 && drag.velocityY > 0.7);
    drag.sheet.style.transition = 'transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1)';
    drag.sheet.style.transform = shouldDismiss ? 'translate3d(0, 105%, 0)' : 'translate3d(0, 0, 0)';

    if (shouldDismiss) {
      window.setTimeout(() => setProfileEditorOpen(false), 190);
    } else {
      window.setTimeout(() => {
        if (!drag.sheet.isConnected) return;
        drag.sheet.style.transition = '';
        drag.sheet.style.transform = '';
        drag.sheet.style.willChange = '';
      }, 240);
    }
  };

  const [activeModal, setActiveModal] = useState(null);
  const [canvasArtifacts, setCanvasArtifacts] = useState([]);
  const [selectedArtifactId, setSelectedArtifactId] = useState(null);
  const [editCanvasText, setEditCanvasText] = useState("");
  const [artifactVersions, setArtifactVersions] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [isMetadataLoaded, setIsMetadataLoaded] = useState(false);
  const [showPrivateOnboarding, setShowPrivateOnboarding] = useState(false);
  const [basicPrice, setBasicPrice] = useState("3");
  const [proPrice, setProPrice] = useState("7");
  const [premiumPrice, setPremiumPrice] = useState("15");
  const [subscriptionPlan, setSubscriptionPlan] = useState("Davora Free");
  const [freeFeatures, setFreeFeatures] = useState([
    "2 chats per day",
    "1 image generation per week",
    "Standard model speed"
  ]);
  const [logoUrl, setLogoUrl] = useState(null);

  // Modals inputs
  const [projectName, setProjectName] = useState("");
  const [projectsList, setProjectsList] = useState([]);
  const [projectMeta, setProjectMeta] = useState({}); // { [projectId]: { icon, instructions } }
  const [projectFiles, setProjectFiles] = useState({}); // { [projectId]: [{ id, name, size, ext, text }] } (this device only)
  const [schedulePrompt, setSchedulePrompt] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [reportText, setReportText] = useState("");
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [codexSnippets, setCodexSnippets] = useState([]);

  // Security States
  const [show2FA, setShow2FA] = useState(false);
  const [twoFactorSecret, setTwoFactorSecret] = useState("");
  const [twoFactorUri, setTwoFactorUri] = useState("");
  const [twoFactorQrCode, setTwoFactorQrCode] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [showPasswordUpdate, setShowPasswordUpdate] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const messagesEndRef = useRef(null);
  const chatBoxRef = useRef(null);
  const ws = useRef(null);
  const streamWatchdogRef = useRef(null);
  const inputRef = useRef(null);
  const [isComposerFocused, setIsComposerFocused] = useState(false); // keyboard open to type a message (not Find in chat)
  const recognitionRef = useRef(null);
  const synthRef = useRef(null);
  const audioRef = useRef(null);
  const plusMenuRef = useRef(null);
  const cameraInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const docInputRef = useRef(null);

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getDocIcon = (ext, size = 18) => {
    const e = (ext || '').toLowerCase();
    if (e === 'pdf') return <FileText size={size} style={{ color: '#ef4444' }} />;
    if (['docx', 'doc'].includes(e)) return <FileText size={size} style={{ color: '#3b82f6' }} />;
    if (['csv', 'tsv', 'xlsx', 'xls'].includes(e)) return <FileSpreadsheet size={size} style={{ color: '#10b981' }} />;
    if (['py', 'js', 'ts', 'jsx', 'tsx', 'html', 'css', 'scss', 'sql', 'json', 'sh', 'rs', 'go', 'java', 'cpp', 'c', 'h'].includes(e)) {
      return <FileCode size={size} style={{ color: '#8b5cf6' }} />;
    }
    return <FileText size={size} style={{ color: '#9ca3af' }} />;
  };

  // Derived messages for the active session
  const activeSession = sessions.find(s => s.id === activeSessionId);
  const messages = activeSession ? activeSession.messages : [];
  const filteredSessions = sessions.filter(s => !archivedSessionIds.includes(s.id) && s.title.toLowerCase().includes(searchQuery.toLowerCase()));
  const archivedSessions = sessions.filter(s => archivedSessionIds.includes(s.id));

  // Rotating suggestion pool — shows 2 random chips at a time
  const allSuggestions = [
    { icon: <Zap size={14} />, text: "Explain quantum computing simply" },
    { icon: <Code size={14} />, text: "Write a Python sorting algorithm" },
    { icon: <PenTool size={14} />, text: "Draft a professional email" },
    { icon: <Lightbulb size={14} />, text: "Brainstorm startup ideas" },
    { icon: <Globe size={14} />, text: "What's happening in the world today?" },
    { icon: <Code size={14} />, text: "Build a REST API with Node.js" },
    { icon: <PenTool size={14} />, text: "Write a cover letter for a tech job" },
    { icon: <Lightbulb size={14} />, text: "Explain how blockchain works" },
    { icon: <Zap size={14} />, text: "Compare React vs Vue in 2026" },
    { icon: <Globe size={14} />, text: "Latest news in AI" },
    { icon: <Code size={14} />, text: "Create a landing page in HTML/CSS" },
    { icon: <Lightbulb size={14} />, text: "Give me 5 productivity tips" },
  ];

  const [visibleSuggestions, setVisibleSuggestions] = useState([]);
  const [autoSuggestion, setAutoSuggestion] = useState("");
  const [greeting, setGreeting] = useState("How can I help you today?");
  const [scheduledTasks, setScheduledTasks] = useState([]);
  const [issueReports, setIssueReports] = useState([]);
  const [developerKeys, setDeveloperKeys] = useState([]);
  const [newKeyName, setNewKeyName] = useState("");
  const [generatedKey, setGeneratedKey] = useState(null);
  const [keyCopied, setKeyCopied] = useState(false);

  const handleTouchStart = (msgId, e) => {
    if (!e.touches || e.touches.length === 0) return;
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };

    if (touchTimerRef.current) clearTimeout(touchTimerRef.current);

    touchTimerRef.current = setTimeout(() => {
      setLongPressMessageId(msgId);
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        try { navigator.vibrate(40); } catch (err) { }
      }
    }, 500);
  };

  const handleTouchEnd = () => {
    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
  };

  const handleTouchMove = (e) => {
    if (touchTimerRef.current && e.touches && e.touches.length > 0) {
      const touch = e.touches[0];
      const diffX = Math.abs(touch.clientX - touchStartRef.current.x);
      const diffY = Math.abs(touch.clientY - touchStartRef.current.y);
      if (diffX > 10 || diffY > 10) {
        clearTimeout(touchTimerRef.current);
        touchTimerRef.current = null;
      }
    }
  };

  useEffect(() => {
    const handleDismissLongPress = () => {
      setLongPressMessageId(null);
    };
    window.addEventListener('click', handleDismissLongPress);
    window.addEventListener('touchstart', handleDismissLongPress, { passive: true });
    return () => {
      window.removeEventListener('click', handleDismissLongPress);
      window.removeEventListener('touchstart', handleDismissLongPress);
    };
  }, []);

  // Lock body scroll when settings or modals are open to prevent gesture lag
  useEffect(() => {
    if (showSettings || activeModal) {
      document.body.style.overflow = 'hidden';
      document.body.style.overscrollBehavior = 'none';
    } else {
      document.body.style.overflow = '';
      document.body.style.overscrollBehavior = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.overscrollBehavior = '';
    };
  }, [showSettings, activeModal]);

  useEffect(() => {
    if (settingsTab === 'Tasks') {
      fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/schedule', {
        headers: { 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`, 'ngrok-skip-browser-warning': 'true' }
      }).then(r => r.json()).then(data => setScheduledTasks(data || []));
    }
    if (settingsTab === 'Reports') {
      fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/report', {
        headers: { 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`, 'ngrok-skip-browser-warning': 'true' }
      }).then(r => r.json()).then(data => setIssueReports(data || []));
    }
    if (settingsTab === 'Developer') {
      fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/developer/keys', {
        headers: { 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`, 'ngrok-skip-browser-warning': 'true' }
      }).then(r => r.json()).then(data => setDeveloperKeys(data || []));
    }
  }, [settingsTab]);

  // Rotate suggestions every 5 seconds
  useEffect(() => {
    // Open sidebar automatically on desktop
    if (window.innerWidth > 768) {
      setSidebarOpen(true);
    }
    const pickRandom = () => {
      const shuffled = [...allSuggestions].sort(() => 0.5 - Math.random());
      setVisibleSuggestions(shuffled.slice(0, 2));
    };
    pickRandom();
    const interval = setInterval(pickRandom, 5000);

    // Set dynamic greeting
    const hour = new Date().getHours();
    let timeOfDay = "day";
    if (hour < 12) timeOfDay = "morning";
    else if (hour < 17) timeOfDay = "afternoon";
    else timeOfDay = "evening";

    const greetings = [
      `Hey there, good ${timeOfDay}`,
      `Hey, good ${timeOfDay}`,
      `Good ${timeOfDay}!`,
    ];
    setGreeting(greetings[Math.floor(Math.random() * greetings.length)]);

    return () => clearInterval(interval);
  }, []);

  // Autocomplete dictionary — prefix-matched suggestions as user types
  const suggestionBank = [
    "What is the weather in ", "Tell me about ", "How do I ",
    "Write a Python script that ", "Explain how ", "What are the latest news in ",
    "Give me 5 tips for ", "Compare ", "Summarize ",
    "Help me write ", "Create a ", "What is ",
    "How does ", "Why is ", "Can you help me with ",
    "Draft an email to ", "Write code for ", "Translate this to ",
    "What happened today in ", "Tell me a joke about ",
    "Plan a trip to ", "Recommend a book about ", "How to fix ",
  ];

  useEffect(() => {
    if (input.length < 3) { setAutoSuggestion(""); return; }
    const lower = input.toLowerCase();
    const match = suggestionBank.find(s => s.toLowerCase().startsWith(lower) && s.toLowerCase() !== lower);
    setAutoSuggestion(match || "");
  }, [input]);

  const showNotification = (msg) => {
    setToast(msg);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => setToast(null), 3000);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setChangePasswordStatus('loading');
    try {
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`
        },
        body: JSON.stringify({ old_password: changeOldPassword, new_password: changeNewPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to change password');
      setChangePasswordStatus('success');
      setChangePasswordMessage('Password changed successfully.');
      setChangeOldPassword('');
      setChangeNewPassword('');
    } catch (err) {
      setChangePasswordStatus('error');
      setChangePasswordMessage(err.message);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    setDeleteMessage('');
    try {
      // First verify password
      const verifyRes = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`
        },
        // We use the change-password endpoint just to verify the current password, by setting it to the same or checking error
        body: JSON.stringify({ old_password: deleteAccountPassword, new_password: deleteAccountPassword + '123' })
      });
      if (!verifyRes.ok) {
        throw new Error('Incorrect password');
      }

      // If correct, proceed to delete
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/delete-account', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`
        }
      });
      if (!res.ok) throw new Error('Failed to delete account');

      // Logout
      localStorage.removeItem('davora_token');
      localStorage.removeItem('davora_email');
      const baseDomain = window.location.host.replace(/^(chat\.|login\.|signup\.|www\.)/, '');
      window.location.href = `${window.location.protocol}//login.${baseDomain}`;
    } catch (err) {
      setIsDeleting(false);
      setDeleteMessage(err.message);
    }
  };

  const handleGenerateApiKey = async () => {
    if (!newKeyName.trim()) return;
    try {
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + `/api/developer/keys?name=${encodeURIComponent(newKeyName)}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`,
          'ngrok-skip-browser-warning': 'true'
        }
      });
      const data = await res.json();
      if (data.status === 'success') {
        setGeneratedKey(data.api_key);
        setNewKeyName('');
        // Refresh list
        const resList = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/developer/keys', {
          headers: { 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`, 'ngrok-skip-browser-warning': 'true' }
        });
        const listData = await resList.json();
        setDeveloperKeys(listData || []);
        showNotification("API Key generated successfully!");
      } else {
        showNotification("Failed to generate API Key");
      }
    } catch (err) {
      showNotification("Failed to generate API Key");
    }
  };

  const handleRevokeApiKey = async (keyId) => {
    try {
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + `/api/developer/keys/${keyId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`,
          'ngrok-skip-browser-warning': 'true'
        }
      });
      if (res.ok) {
        setDeveloperKeys(developerKeys.filter(k => k.id !== keyId));
        showNotification("API Key revoked");
      } else {
        showNotification("Failed to revoke API Key");
      }
    } catch (err) {
      showNotification("Failed to revoke API Key");
    }
  };

  const handleUpgrade = async (tier) => {
    if (typeof window === "undefined") return;

    const isMobile = window.Capacitor || window.location.hostname === 'localhost';

    const runWebCheckout = async () => {
      showNotification(`Initiating secure checkout for Davora ${tier.charAt(0).toUpperCase() + tier.slice(1)}...`);
      try {
        const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/checkout/initiate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`,
            'ngrok-skip-browser-warning': 'true'
          },
          body: JSON.stringify({ tier: tier })
        });

        const data = await res.json();

        if (data.status === "success" && data.payment_link) {
          if (window.Capacitor) {
            const { Browser } = await import('@capacitor/browser');
            await Browser.open({ url: data.payment_link });
          } else {
            window.location.href = data.payment_link;
          }
        } else if (data.status === "fallback") {
          const makePayment = () => {
            window.FlutterwaveCheckout({
              public_key: process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY,
              tx_ref: data.tx_ref,
              amount: parseFloat(data.amount),
              currency: data.currency,
              payment_options: "card, mobilemoneyghana, ussd",
              customer: { email: userEmail, name: "Davora User" },
              customizations: { title: `Davora ${tier.charAt(0).toUpperCase() + tier.slice(1)}`, description: "Premium AI Access" },
              callback: async function (cbData) {
                try {
                  await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/verify-payment', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}` },
                    body: JSON.stringify({ tx_ref: cbData.tx_ref, transaction_id: String(cbData.transaction_id) })
                  });
                  setSubscriptionPlan(`Davora ${tier.charAt(0).toUpperCase() + tier.slice(1)} Active`);
                  showNotification(`Upgraded to Davora ${tier.charAt(0).toUpperCase() + tier.slice(1)} successfully!`);
                } catch (e) { showNotification("Payment verification failed."); }
              },
              onclose: function () { }
            });
          };

          if (!window.FlutterwaveCheckout) {
            const script = document.createElement("script");
            script.src = "https://checkout.flutterwave.com/v3.js";
            script.onload = makePayment;
            document.body.appendChild(script);
          } else {
            makePayment();
          }
        } else {
          showNotification("Failed to initiate checkout.");
        }
      } catch (e) {
        showNotification("Server error during checkout initiation.");
      }
    };

    const isNativeAndroid = typeof window !== "undefined" && (
      window.Capacitor?.getPlatform() === 'android' ||
      (Boolean(window.Capacitor) && window.location.hostname === 'localhost')
    );

    if (isNativeAndroid) {
      showNotification(`Connecting to Google Play Store...`);
      let billingStage = "initialization";
      try {
        const productMap = {
          basic: "davora_sub_basic",
          pro: "davora_sub_pro",
          premium: "davora_sub_premium"
        };
        const productId = productMap[tier] || `davora_sub_${tier}`;

        const { NativePurchases, PURCHASE_TYPE } = await import('@capgo/native-purchases');
        const subType = PURCHASE_TYPE?.SUBS || 'SUBS';

        // 1. Check if Google Play Billing is supported on device (with connection retry)
        let isBillingSupported = false;
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const support = await NativePurchases.isBillingSupported();
            if (support?.isBillingSupported) {
              isBillingSupported = true;
              break;
            }
          } catch (e) {
            console.warn(`Billing support check attempt ${attempt + 1} caught exception:`, e);
          }
          await new Promise(r => setTimeout(r, 600));
        }

        // 2. Query product details directly from Google Play to obtain live IDs, pricing, and offer tokens
        let liveProduct = null;
        try {
          const probe = await NativePurchases.getProducts({
            productIdentifiers: [productId],
            productType: subType
          });
          console.info("[Davora billing] getProducts returned:", probe);
          if (probe?.products && probe.products.length > 0) {
            liveProduct = probe.products[0];
            isBillingSupported = true;
          }
        } catch (probeErr) {
          console.warn("[Davora billing] Initial getProducts failed:", probeErr);
        }

        if (!isBillingSupported) {
          showNotification("Google Play Billing is unavailable on this device. (Please verify Play Store login)");
          return;
        }

        // 3. Launch purchase flow with live parameters returned by Google Play
        const discoveredPlanId = liveProduct?.identifier || "monthly";
        const discoveredOfferToken = liveProduct?.offerToken || liveProduct?.offer_token;

        const purchaseAttempts = [
          // Attempt 1: Product ID with discovered Base Plan ID and offerToken
          {
            productIdentifier: productId,
            planIdentifier: discoveredPlanId,
            offerToken: discoveredOfferToken,
            productType: subType
          },
          // Attempt 2: Product ID with discovered Base Plan ID
          {
            productIdentifier: productId,
            planIdentifier: discoveredPlanId,
            productType: subType
          },
          // Attempt 3: Inverted parameters (some plugin versions map base plan to productIdentifier)
          {
            productIdentifier: discoveredPlanId,
            planIdentifier: productId,
            offerToken: discoveredOfferToken,
            productType: subType
          },
          // Attempt 4: Product ID with offerToken only
          {
            productIdentifier: productId,
            offerToken: discoveredOfferToken,
            productType: subType
          },
          // Attempt 5: Product ID only (default backwards-compatible plan)
          {
            productIdentifier: productId,
            productType: subType
          },
          // Attempt 6: Discovered identifier only
          {
            productIdentifier: discoveredPlanId,
            productType: subType
          }
        ];

        let billingResult = null;
        let lastPurchaseErr = null;

        for (const params of purchaseAttempts) {
          // Remove null/undefined properties
          const cleanParams = {};
          for (const [k, v] of Object.entries(params)) {
            if (v !== undefined && v !== null && v !== "") {
              cleanParams[k] = v;
            }
          }

          try {
            console.info("[Davora billing] Launching purchaseProduct with:", cleanParams);
            billingResult = await NativePurchases.purchaseProduct(cleanParams);
            if (billingResult) {
              console.info("[Davora billing] purchaseProduct succeeded with:", cleanParams);
              break;
            }
          } catch (err) {
            lastPurchaseErr = err;
            console.warn("[Davora billing] Attempt failed with:", cleanParams, err);
            const errLower = String(err?.message || err).toLowerCase();
            if (errLower.includes("cancel") || errLower.includes("user_canceled")) {
              showNotification("Subscription checkout cancelled.");
              return;
            }
          }
        }

        if (!billingResult && lastPurchaseErr) {
          const errLower = String(lastPurchaseErr?.message || lastPurchaseErr).toLowerCase();
          if (errLower.includes("already") || errLower.includes("owned") || errLower.includes("subscribed") || errLower.includes("item_already_owned")) {
            console.info("[Davora billing] Subscription already active on Google Play, recovering token...");
            try {
              if (typeof NativePurchases.restorePurchases === 'function') {
                await NativePurchases.restorePurchases();
              }
              if (typeof NativePurchases.getPurchases === 'function') {
                const existing = await NativePurchases.getPurchases({ productType: subType });
                const matched = existing?.purchases?.find(p => p.productIdentifier === productId || (p.purchaseToken && p.isActive !== false));
                if (matched?.purchaseToken) {
                  billingResult = matched;
                }
              }
            } catch (restoreErr) {
              console.warn("[Davora billing] Existing purchase recovery notice:", restoreErr);
            }
          }
          if (!billingResult) {
            throw lastPurchaseErr;
          }
        }
        const token = billingResult?.purchaseToken || billingResult?.transactionId;

        if (token) {
          showNotification("Purchase successful! Activating subscription...");

          const verifyRes = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/subscription/verify-google', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`,
              'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify({
              productId: productId,
              purchaseToken: token,
              packageName: "com.davora.xyz"
            })
          });

          if (verifyRes.ok) {
            showNotification(`Upgraded to Davora ${tier.charAt(0).toUpperCase() + tier.slice(1)} successfully!`);
            setSubscriptionPlan(`Davora ${tier.charAt(0).toUpperCase() + tier.slice(1)} Active`);
            setTimeout(() => window.location.reload(), 1500);
          } else {
            let errorDetail = "Subscription verification failed. Please contact support.";
            try {
              const errData = await verifyRes.json();
              if (errData?.detail) {
                errorDetail = `Verification error (${verifyRes.status}): ${errData.detail}`;
              }
            } catch (jsonErr) {}
            showNotification(errorDetail);
          }
        }
      } catch (err) {
        console.warn("[Davora billing] checkout failed", {
          stage: billingStage,
          message: err?.message || String(err),
          code: err?.code ?? null,
          details: err
        });
        const errStr = String(err?.message || err).toLowerCase();
        if (errStr.includes("cancel") || errStr.includes("user_canceled")) {
          showNotification("Subscription checkout cancelled.");
        } else {
          showNotification(`Google Play Billing: ${err?.message || "Payment could not be completed."}`);
        }
      }
      return;
    }

    await runWebCheckout();
  };

  // Global Fetch Interceptor to catch 401 Unauthorized, handle server errors, and catch network drops
  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      let [resource, config] = args;
      if (resource && (resource.includes('api.davora.xyz') || resource.includes('localhost') || resource.includes('ngrok'))) {
        config = config || {};
        config.credentials = 'include';

        // Strip stale user tokens on production web to force fallback to the secure HTTPOnly cookie
        // But keep the token if localStorage has a valid one (mobile app / token-based auth)
        const isMobile = window.Capacitor || window.location.hostname === 'localhost' || (typeof navigator !== 'undefined' && /Mobi|Android|iPhone/i.test(navigator.userAgent));
        const hasStoredToken = localStorage.getItem('davora_token');
        if (!isMobile && !hasStoredToken && config.headers) {
          let authVal = '';
          if (typeof config.headers.get === 'function') {
            authVal = config.headers.get('Authorization') || config.headers.get('authorization') || '';
          } else {
            authVal = config.headers['Authorization'] || config.headers['authorization'] || '';
          }
          if (authVal && !authVal.includes('dev_sk_davora_')) {
            if (typeof config.headers.delete === 'function') {
              config.headers.delete('Authorization');
              config.headers.delete('authorization');
            } else {
              delete config.headers['Authorization'];
              delete config.headers['authorization'];
            }
          }
        }

        args = [resource, config];
      }

      try {
        const response = await originalFetch(...args);

        if (response.status >= 500) {
          console.warn(`Interventions: Infrastructure Error ${response.status} on ${resource}`);
          return new Response(JSON.stringify({ detail: "An unexpected server error occurred. Please try again later." }), {
            status: response.status,
            headers: { 'Content-Type': 'application/json' }
          });
        }

        if (response.status === 401) {
          document.cookie = "davora_auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.davora.xyz;";
          setToast("Session expired. Please log in again.");
          setTimeout(() => {
            const isMobile = window.Capacitor || window.location.hostname === 'localhost' || (typeof navigator !== 'undefined' && /Mobi|Android|iPhone/i.test(navigator.userAgent));
            if (isMobile) {
              router.push('/login');
            } else {
              const baseDomain = window.location.host.replace(/^(chat\.|login\.|signup\.|www\.)/, '');
              window.location.href = `${window.location.protocol}//login.${baseDomain}`;
            }
          }, 1500);
        }
        return response;
      } catch (err) {
        console.error("Network Fetch Failure intercepted:", err);
        showNotification("Connection lost. Please check your internet connection.");
        return new Response(JSON.stringify({ detail: "Connection lost. Please try again." }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    };
    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  // Initialization & DB Fetching
  useEffect(() => {
    const cachedLogo = localStorage.getItem('davora_logo_url');
    if (cachedLogo) setLogoUrl(cachedLogo);
    const isMobile = window.Capacitor || window.location.hostname === 'localhost' || (typeof navigator !== 'undefined' && /Mobi|Android|iPhone/i.test(navigator.userAgent));

    // Process URL query parameters if arriving from login redirect
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlToken = urlParams.get('token');
      const urlEmail = urlParams.get('email');
      const expiresDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
      const domainStr = window.location.hostname.includes('davora.xyz') ? 'domain=.davora.xyz;' : '';

      if (urlToken) {
        localStorage.setItem('davora_token', urlToken);
        document.cookie = `davora_auth=1; path=/; ${domainStr} expires=${expiresDate}; max-age=31536000; SameSite=Lax`;
        if (urlEmail) {
          localStorage.setItem('davora_email', urlEmail);
          document.cookie = `davora_email=${encodeURIComponent(urlEmail)}; path=/; ${domainStr} expires=${expiresDate}; max-age=31536000; SameSite=Lax`;
        }
        const cleanUrl = window.location.pathname + window.location.hash;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    }

    let token = localStorage.getItem('davora_token') || '';
    const emailCookie = document.cookie.split('; ').find(c => c.startsWith('davora_email='));
    let email = emailCookie ? decodeURIComponent(emailCookie.split('=')[1]) : null;
    if (!email) {
      email = localStorage.getItem('davora_email');
    }
    const cleanEmail = email ? email.replace(/^"+|"+$/g, '') : "User";

    // Client-side authentication check
    const hasAuthCookie = document.cookie.includes('davora_auth=1');
    if (!token && !hasAuthCookie) {
      if (isMobile) {
        router.push('/login');
      } else {
        const baseDomain = window.location.host.replace(/^(chat\.|login\.|signup\.|www\.)/, '');
        window.location.href = `${window.location.protocol}//login.${baseDomain}`;
      }
      return;
    }

    // Ensure davora_auth cookie is synced for 1 year if we have a valid token
    if (token && !hasAuthCookie) {
      const expiresDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
      const domainStr = window.location.hostname.includes('davora.xyz') ? 'domain=.davora.xyz;' : '';
      document.cookie = `davora_auth=1; path=/; ${domainStr} expires=${expiresDate}; max-age=31536000; SameSite=Lax`;
    }

    setUserEmail(cleanEmail);

    const fetchSessions = async () => {
      try {
        const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/sessions', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true'
          },
          cache: 'no-store'
        });
        if (res.status === 401) {
          localStorage.removeItem("davora_token");
          router.push("/login");
          return;
        }
        if (res.ok) {
          const rawDbSessions = await res.json();
          const dbSessions = (rawDbSessions || []).map(s => {
            if (isCasualGreeting(s.title)) {
              const substantive = s.messages?.find(m => m.role === 'user' && !isCasualGreeting(m.content));
              return {
                ...s,
                title: substantive ? (substantive.content.length > 32 ? substantive.content.substring(0, 32).trim() + '...' : substantive.content.trim()) : 'New Chat'
              };
            }
            return s;
          });
          setSessions(dbSessions);

          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz';
          const defaultHeaders = {
            'Authorization': `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true'
          };

          // Parallelize all dependent calls simultaneously instead of sequentially
          const [metaResult, projResult, codexResult, configResult, subResult] = await Promise.allSettled([
            fetch(`${apiUrl}/api/metadata`, { headers: defaultHeaders, cache: 'no-store' }),
            fetch(`${apiUrl}/api/projects`, { headers: defaultHeaders, cache: 'no-store' }),
            fetch(`${apiUrl}/api/codex`, { headers: defaultHeaders, cache: 'no-store' }),
            fetch(`${apiUrl}/api/config`, { headers: { 'ngrok-skip-browser-warning': 'true' }, cache: 'no-store' }),
            fetch(`${apiUrl}/api/subscription`, { headers: defaultHeaders, cache: 'no-store' })
          ]);

          if (metaResult.status === 'fulfilled' && metaResult.value.ok) {
            try {
              const meta = await metaResult.value.json();
              try {
                const parsed = JSON.parse(meta.prefs);
                setPrefs(prev => ({ ...prev, ...parsed }));
                if (parsed.biometricLogin) {
                  localStorage.setItem('davora_biometric_enabled', 'true');
                }
              } catch (e) { }
              try { setCanvasArtifacts(JSON.parse(meta.canvas)); } catch (e) { }
              try { setPinnedSessionIds(JSON.parse(meta.pins)); } catch (e) { }
              try { setRatings(JSON.parse(meta.ratings)); } catch (e) { }
              try { const a = JSON.parse(meta.archived); if (Array.isArray(a)) setArchivedSessionIds(a); } catch (e) { }
              try { const pm = JSON.parse(meta.project_meta); if (pm && typeof pm === 'object' && !Array.isArray(pm)) setProjectMeta(pm); } catch (e) { }

              const savedActive = meta.active_session_id;
              if (savedActive === "new") {
                setActiveSessionId(null);
              } else if (savedActive && dbSessions.some(s => s.id === savedActive)) {
                setActiveSessionId(savedActive);
              } else if (dbSessions.length > 0) {
                setActiveSessionId(dbSessions[0].id);
              }
            } catch (e) { }
          }
          setIsMetadataLoaded(true);

          if (projResult.status === 'fulfilled' && projResult.value.ok) {
            try { setProjectsList(await projResult.value.json()); } catch (e) { }
          }

          if (codexResult.status === 'fulfilled' && codexResult.value.ok) {
            try { setCodexSnippets(await codexResult.value.json()); } catch (e) { }
          }

          if (configResult.status === 'fulfilled' && configResult.value.ok) {
            try {
              const cfg = await configResult.value.json();
              setBasicPrice(cfg.basic_price || "3");
              setProPrice(cfg.pro_price || "7");
              setPremiumPrice(cfg.premium_price || "15");
              if (cfg.free_features && Array.isArray(cfg.free_features) && cfg.free_features.length > 0) {
                setFreeFeatures(cfg.free_features);
              }
              if (cfg.logo_url) {
                setLogoUrl(cfg.logo_url);
                localStorage.setItem('davora_logo_url', cfg.logo_url);
              }
            } catch (e) { }
          }

          if (subResult.status === 'fulfilled' && subResult.value.ok) {
            try {
              const sub = await subResult.value.json();
              setSubscriptionPlan(sub.plan_name);
            } catch (e) { }
          }
        }
      } catch (err) {
        console.error("Failed to fetch from DB", err);
        const isMobile = window.Capacitor || window.location.hostname === 'localhost' || (typeof navigator !== 'undefined' && /Mobi|Android|iPhone/i.test(navigator.userAgent));
        if (isMobile && !localStorage.getItem('davora_token')) {
          router.push('/login');
        }
      }
    };
    fetchSessions();

    if (window.innerWidth < 768) setSidebarOpen(false);
    if (inputRef.current) inputRef.current.focus();

    if (typeof window !== "undefined") {
      synthRef.current = window.speechSynthesis;
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        const isMobile = (typeof window !== "undefined" && (window.Capacitor || (typeof navigator !== "undefined" && /Mobi|Android|iPhone/i.test(navigator.userAgent))));
        recognitionRef.current.continuous = !isMobile;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.onresult = (event) => {
          let transcript = "";
          for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          setInput(transcript);
        };
        recognitionRef.current.onerror = (event) => {
          console.error("Speech recognition error:", event.error);
          setIsListening(false);
        };
        recognitionRef.current.onend = () => setIsListening(false);
      }
    }
  }, []);

  // Swipe-from-edge gesture to open/close sidebar (like ChatGPT, WhatsApp, etc.)
  useEffect(() => {
    let touchStartX = 0;
    let touchStartY = 0;
    let isSwiping = false;

    const handleTouchStart = (e) => {
      if (showSettings || activeModal || !e.touches || e.touches.length === 0) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      isSwiping = false;
    };

    const handleTouchMove = (e) => {
      if (showSettings || activeModal || isSwiping || !e.touches || e.touches.length === 0) return;
      const touchX = e.touches[0].clientX;
      const touchY = e.touches[0].clientY;
      const diffX = touchX - touchStartX;
      const diffY = Math.abs(touchY - touchStartY);

      // Ignore vertical scrolls — only trigger on clearly horizontal swipes
      if (diffY > Math.abs(diffX) * 0.7) return;

      // Swipe RIGHT from left edge zone → open sidebar
      // Edge zone = 40% of screen width or 160px, whichever is smaller
      const edgeZone = Math.min(window.innerWidth * 0.4, 160);
      if (!sidebarOpen && touchStartX < edgeZone && diffX > 30) {
        isSwiping = true;
        setSidebarOpen(true);
        if (navigator.vibrate) navigator.vibrate(10);
      }
      // Swipe LEFT anywhere → close sidebar (only when it's open)
      if (sidebarOpen && diffX < -40) {
        isSwiping = true;
        setSidebarOpen(false);
        if (navigator.vibrate) navigator.vibrate(10);
      }
    };

    document.addEventListener('touchstart', handleTouchStart, { passive: true, capture: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: true, capture: true });
    return () => {
      document.removeEventListener('touchstart', handleTouchStart, { capture: true });
      document.removeEventListener('touchmove', handleTouchMove, { capture: true });
    };
  }, [sidebarOpen, showSettings, activeModal]);

  // 2026 Dynamic Thinking States
  useEffect(() => {
    if (!isTyping) {
      setThinkingText("Thinking...");
      return;
    }
    const states = ["Thinking...", "Generating response...", "Writing..."];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % states.length;
      setThinkingText(states[i]);
    }, 2000);
    return () => clearInterval(interval);
  }, [isTyping]);

  // 2026 Command Palette Keybind (Ctrl+K / Cmd+K)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCmdPalette(prev => !prev);
      }
      if (e.key === 'Escape') {
        setShowCmdPalette(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Close plus menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(event.target)) {
        setShowPlusMenu(false);
      }
      if (!event.target.closest('.more-menu-wrapper')) {
        setOpenMoreMenuId(null);
      }
      if (!event.target.closest('.active-chat-menu-wrapper')) {
        setShowActiveChatMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const syncMetadata = (updates) => {
    const token = (localStorage.getItem('davora_token') || '');
    const hasAuthCookie = document.cookie.includes('davora_auth=1');
    if (!token && !hasAuthCookie) return;
    fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/metadata', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
        'ngrok-skip-browser-warning': 'true'
      },
      body: JSON.stringify(updates)
    }).catch(err => console.error("Meta Sync error", err));
  };

  // Persist personalization changes after saved metadata has loaded.
  // This prevents the initial default state from overwriting the user's saved preferences.
  useEffect(() => {
    if (!isMetadataLoaded) return;
    syncMetadata({ prefs: JSON.stringify(prefs) });
  }, [prefs, isMetadataLoaded]);

  useEffect(() => {
    activeSessionIdRef.current = activeSessionId;
    syncMetadata({ active_session_id: activeSessionId || "new" });
  }, [activeSessionId]);

  // Keep sessionsRef in sync for beforeunload handler
  useEffect(() => {
    sessionsRef.current = sessions;
  }, [sessions]);

  useEffect(() => {
    // Persist to DB when typing stops
    if (isTyping || !activeSessionId) return;
    const currentSession = sessions.find(s => s.id === activeSessionId);
    if (!currentSession || currentSession.isTemporary) return;

    // Clean isStreaming flags before syncing
    const cleanSession = {
      ...currentSession,
      messages: currentSession.messages.map(m => ({ ...m, isStreaming: undefined }))
    };

    const isAuthenticated = document.cookie.includes('davora_auth=1');
    if (isAuthenticated) {
      const token = localStorage.getItem('davora_token') || '';
      fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(cleanSession)
      }).catch(err => console.error("DB Sync error", err));
    }
  }, [sessions, isTyping, activeSessionId]);

  // Force-sync active session before page unload (prevents data loss on refresh)
  useEffect(() => {
    const handleBeforeUnload = () => {
      const sessionId = activeSessionIdRef.current;
      if (!sessionId) return;
      const isAuthenticated = document.cookie.includes('davora_auth=1');
      if (!isAuthenticated) return;

      // Use sessionsRef to get latest state
      const allSessions = sessionsRef.current || [];
      const currentSession = allSessions.find(s => s.id === sessionId);
      if (!currentSession || currentSession.isTemporary) return;

      const cleanSession = {
        ...currentSession,
        messages: currentSession.messages.map(m => ({ ...m, isStreaming: undefined }))
      };

      // fetch with keepalive: true and text/plain to bypass CORS preflight during page unload
      const token = localStorage.getItem('davora_token') || '';
      fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + `/api/sessions/unload?token=${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain' // Must be text/plain to prevent CORS preflight from being aborted
        },
        body: JSON.stringify(cleanSession),
        keepalive: true
      }).catch(err => console.error("Unload Sync error", err));
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  useEffect(() => {
    if (mobileSettingsView !== 'menu') {
      if (settingsSearchQuery) setSettingsSearchQuery('');
      return;
    }
    const sidebar = document.querySelector('.settings-sidebar');
    const nav = sidebar?.querySelector('.settings-nav');
    if (!sidebar || !nav) return;
    const query = settingsSearchQuery.trim().toLowerCase();
    const profile = sidebar.querySelector('.settings-profile-header');
    const search = sidebar.querySelector('.settings-search-pill');
    const groups = Array.from(nav.querySelectorAll('.settings-nav-group'));
    let visibleCount = 0;
    groups.forEach(group => {
      const buttons = Array.from(group.querySelectorAll('.settings-nav-btn'));
      let groupCount = 0;
      buttons.forEach(button => {
        const matches = !query || button.textContent.toLowerCase().includes(query);
        button.style.display = matches ? '' : 'none';
        if (matches) groupCount++;
      });
      group.style.display = groupCount ? '' : 'none';
      visibleCount += groupCount;
    });
    if (profile) profile.style.display = query ? 'none' : '';
    let empty = sidebar.querySelector('.settings-no-results');
    if (query && visibleCount === 0) {
      if (!empty) {
        empty = document.createElement('div');
        empty.className = 'settings-no-results';
        empty.textContent = 'No results';
        nav.appendChild(empty);
      }
    } else if (empty) {
      empty.remove();
    }
    if (search) search.style.marginTop = query ? 'auto' : '';
    return () => {
      groups.forEach(group => {
        group.style.display = '';
        group.querySelectorAll('.settings-nav-btn').forEach(button => { button.style.display = ''; });
      });
      if (profile) profile.style.display = '';
      sidebar.querySelector('.settings-no-results')?.remove();
    };
  }, [settingsSearchQuery, mobileSettingsView, showSettings]);

  useEffect(() => {
    const accentMap = {
      blue: ['#3b82f6', '#2563eb', '#ffffff'],
      green: ['#22c55e', '#16a34a', '#000000'],
      purple: ['#a855f7', '#9333ea', '#ffffff'],
      orange: ['#f97316', '#ea580c', '#000000'],
      pink: ['#ec4899', '#db2777', '#ffffff']
    };
    const accent = accentMap[prefs.accentColor];
    if (!accent) {
      ['--accent-color','--accent-hover','--accent-text','--send-btn-active-bg','--send-btn-active-color','--send-btn-active-border','--user-bubble','--user-bubble-text'].forEach(key => document.body.style.removeProperty(key));
    } else {
      document.body.style.setProperty('--accent-color', accent[0]);
      document.body.style.setProperty('--accent-hover', accent[1]);
      document.body.style.setProperty('--accent-text', accent[2]);
      document.body.style.setProperty('--send-btn-active-bg', accent[0]);
      document.body.style.setProperty('--send-btn-active-color', accent[2]);
      document.body.style.setProperty('--send-btn-active-border', accent[0]);
      document.body.style.setProperty('--user-bubble', accent[0]);
      document.body.style.setProperty('--user-bubble-text', accent[2]);
    }
  }, [prefs.accentColor]);

  useEffect(() => {
    document.body.classList.remove('light-theme', 'amoled-theme');
    if (prefs.theme === 'light') {
      document.body.classList.add('light-theme');
    } else if (prefs.theme === 'amoled') {
      document.body.classList.add('amoled-theme');
    }
  }, [prefs.theme]);

  useEffect(() => {
    if (!isMetadataLoaded) return;
    syncMetadata({ prefs: JSON.stringify(prefs) });
  }, [prefs, isMetadataLoaded]);

  useEffect(() => {
    if (!isMetadataLoaded) return;
    syncMetadata({ ratings: JSON.stringify(ratings) });
  }, [ratings, isMetadataLoaded]);

  useEffect(() => {
    if (!isMetadataLoaded) return;
    syncMetadata({ pins: JSON.stringify(pinnedSessionIds) });
  }, [pinnedSessionIds, isMetadataLoaded]);

  // Archived chats: restore from this device first (the server value, if any, replaces it on load)
  useEffect(() => {
    try {
      const local = JSON.parse(localStorage.getItem('davora_archived') || '[]');
      if (Array.isArray(local)) setArchivedSessionIds(local);
    } catch (e) { }
  }, []);

  useEffect(() => {
    if (!isMetadataLoaded) return;
    try { localStorage.setItem('davora_archived', JSON.stringify(archivedSessionIds)); } catch (e) { }
    syncMetadata({ archived: JSON.stringify(archivedSessionIds) });
  }, [archivedSessionIds, isMetadataLoaded]);

  // Locked chats: this-device only, intentionally not synced to the backend.
  // Restore on mount.
  useEffect(() => {
    try {
      const local = JSON.parse(localStorage.getItem('davora_locked') || '[]');
      if (Array.isArray(local)) setLockedSessionIds(local);
    } catch (e) { }
  }, []);

  useEffect(() => {
    try { localStorage.setItem('davora_locked', JSON.stringify(lockedSessionIds)); } catch (e) { }
  }, [lockedSessionIds]);

  // Project icons + instructions: restore from this device first (the server value, if any, replaces it on load)
  useEffect(() => {
    try {
      const m = JSON.parse(localStorage.getItem('davora_project_meta') || '{}');
      if (m && typeof m === 'object' && !Array.isArray(m)) setProjectMeta(m);
    } catch (e) { }
    try {
      const f = JSON.parse(localStorage.getItem('davora_project_files') || '{}');
      if (f && typeof f === 'object' && !Array.isArray(f)) setProjectFiles(f);
    } catch (e) { }
  }, []);

  // Icons + instructions follow the account when the server accepts them; files stay on this device
  useEffect(() => {
    if (!isMetadataLoaded) return;
    syncMetadata({ project_meta: JSON.stringify(projectMeta) });
  }, [projectMeta, isMetadataLoaded]);

  useEffect(() => {
    if (!isMetadataLoaded) return;
    syncMetadata({ canvas: JSON.stringify(canvasArtifacts) });
  }, [canvasArtifacts, isMetadataLoaded]);

  const saveToCanvas = (content) => {
    const artifactId = Date.now().toString();
    const newArtifact = {
      id: artifactId,
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      content: content
    };

    setArtifactVersions(prev => ({
      ...prev,
      [artifactId]: [{
        versionId: Date.now().toString(),
        content: content,
        date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]
    }));

    setCanvasArtifacts(prev => [newArtifact, ...prev]);
    setCanvasOpen(true);
    showNotification("Saved to Canvas!");
  };

  const togglePin = (e, id) => {
    e.stopPropagation();
    setPinnedSessionIds(prev => prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]);
  };

  const toggleLock = (e, id) => {
    if (e) e.stopPropagation();
    setLockedSessionIds(prev => {
      const isCurrentlyLocked = prev.includes(id);
      if (isCurrentlyLocked) {
        // Unlocking from the menu still requires it to have been authenticated to get here, so just remove it.
        return prev.filter(lid => lid !== id);
      }
      // Locking: forget any standing in-memory unlock and hide the chat immediately.
      unlockedThisSessionRef.current.delete(id);
      if (activeSessionId === id) setActiveSessionId(null);
      return [...prev, id];
    });
  };

  // Gate opening a locked chat behind device biometrics. On platforms without
  // biometrics (web/desktop) it opens directly, same fallback the app-wide lock uses.
  const openSession = async (id) => {
    if (!lockedSessionIds.includes(id) || unlockedThisSessionRef.current.has(id)) {
      setActiveSessionId(id);
      if (window.innerWidth < 768) setSidebarOpen(false);
      return;
    }
    const isNativeMobile = typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
    if (!isNativeMobile) {
      unlockedThisSessionRef.current.add(id);
      setActiveSessionId(id);
      if (window.innerWidth < 768) setSidebarOpen(false);
      return;
    }
    try {
      const { NativeBiometric } = await import('@capgo/capacitor-native-biometric');
      const check = await NativeBiometric.isAvailable();
      if (!check || !check.isAvailable) {
        unlockedThisSessionRef.current.add(id);
        setActiveSessionId(id);
        if (window.innerWidth < 768) setSidebarOpen(false);
        return;
      }
      await NativeBiometric.verifyIdentity({
        reason: "Unlock this chat with your biometric identity",
        title: "Chat Locked",
        subtitle: "Confirm your identity",
        description: "Scan your fingerprint or face to open this chat"
      });
      unlockedThisSessionRef.current.add(id);
      setActiveSessionId(id);
      if (window.innerWidth < 768) setSidebarOpen(false);
    } catch (err) {
      console.warn("Chat unlock canceled or failed:", err);
      // Stay closed — don't open the chat if verification failed or was canceled.
    }
  };

  // ---- Projects: create / save / delete from the Projects page ----
  const saveProjectDetails = (id, { icon, instructions, files }) => {
    const nextMeta = { ...projectMeta, [id]: { icon, instructions } };
    const nextFiles = { ...projectFiles, [id]: files };
    setProjectMeta(nextMeta);
    setProjectFiles(nextFiles);
    try { localStorage.setItem('davora_project_meta', JSON.stringify(nextMeta)); } catch (e) { }
    try {
      localStorage.setItem('davora_project_files', JSON.stringify(nextFiles));
    } catch (e) {
      showNotification('Not enough storage on this device to keep all the project files.');
    }
  };

  const createProjectFromPage = async ({ name, icon, instructions, files }) => {
    try {
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}` },
        body: JSON.stringify({ name })
      });
      if (!res.ok) throw new Error('Create project failed');
      const newProj = await res.json();
      setProjectsList(prev => [...prev, newProj]);
      saveProjectDetails(newProj.id, { icon, instructions, files });
      showNotification('Project created!');
      return true;
    } catch (e) {
      showNotification('Failed to create project');
      return false;
    }
  };

  const saveExistingProject = (id, details) => {
    saveProjectDetails(id, details);
    showNotification('Project saved!');
  };

  const deleteProjectFromPage = async (proj) => {
    if (!confirm("Are you sure you want to delete this project? Any linked chats will be unlinked.")) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz'}/api/projects/${proj.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}` }
      });
      if (!res.ok) throw new Error('Delete project failed');
      setProjectsList(prev => prev.filter(p => p.id !== proj.id));
      setSessions(prev => prev.map(s => s.project_id === proj.id ? { ...s, project_id: null } : s));
      const nextMeta = { ...projectMeta };
      delete nextMeta[proj.id];
      const nextFiles = { ...projectFiles };
      delete nextFiles[proj.id];
      setProjectMeta(nextMeta);
      setProjectFiles(nextFiles);
      try { localStorage.setItem('davora_project_meta', JSON.stringify(nextMeta)); } catch (e) { }
      try { localStorage.setItem('davora_project_files', JSON.stringify(nextFiles)); } catch (e) { }
      showNotification('Project deleted!');
    } catch (e) {
      showNotification('Failed to delete project.');
    }
  };

  // Chats inside a project follow that project's instructions and see its text files.
  // Chats outside a project get exactly the user's own custom instructions, as before.
  const buildCustomInstructions = (sessionId) => {
    // Send personalization choices through the existing custom-instructions channel as well
    // as the structured payload fields, so the AI receives them as actionable instructions.
    const personalizationInstructions = [
      'Response style preferences (follow these unless they conflict with safety or the user\'s request):',
      `Base style and tone: ${prefs.baseStyle && prefs.baseStyle !== 'Default' ? prefs.baseStyle : 'Use Davora’s normal balanced style and tone'}.`,
      `Warmth: ${prefs.characteristicsWarm === 'More' ? 'Use a friendlier, more personable tone.' : prefs.characteristicsWarm === 'Less' ? 'Use a more professional, factual tone.' : 'Keep warmth balanced and natural.'}`,
      `Enthusiasm: ${prefs.characteristicsEnthusiastic === 'More' ? 'Use more energy and excitement.' : prefs.characteristicsEnthusiastic === 'Less' ? 'Use a calmer, more neutral tone.' : 'Keep energy balanced.'}`,
      `Headers and lists: ${prefs.characteristicsHeaders === 'More' ? 'Use clear headings, bullets, and lists when helpful.' : prefs.characteristicsHeaders === 'Less' ? 'Prefer natural paragraphs over headings and lists.' : 'Use balanced formatting only when it improves clarity.'}`,
      `Emoji: ${prefs.characteristicsEmoji === 'More' ? 'Use emojis more often when appropriate.' : prefs.characteristicsEmoji === 'Less' ? 'Avoid emojis unless they are useful or requested.' : 'Use emojis sparingly and naturally.'}`
    ].join('\n');
    const base = [prefs.customInstructions || '', personalizationInstructions].filter(Boolean).join('\n\n');
    const session = sessions.find(x => x.id === sessionId) || (sessionsRef.current || []).find(x => x.id === sessionId);
    const projId = session && session.project_id;
    if (!projId) return base;

    const parts = [];
    if (base) parts.push(base);

    const instr = ((projectMeta[projId] && projectMeta[projId].instructions) || '').trim();
    if (instr) parts.push('Project instructions (follow these for this whole chat):\n' + instr.slice(0, 4000));

    const files = projectFiles[projId] || [];
    if (files.length > 0) {
      let budget = 24000;
      const blocks = [];
      for (const f of files) {
        if (budget <= 0) break;
        const header = `--- ${f.name} ---\n`;
        const room = budget - header.length;
        if (room <= 0) break;
        const text = (f.text || '').slice(0, room);
        blocks.push(header + text + ((f.text || '').length > room ? '\n[file truncated]' : ''));
        budget -= header.length + text.length;
      }
      if (blocks.length) parts.push('Project files (reference material for this project):\n' + blocks.join('\n\n'));
    }
    return parts.join('\n\n');
  };

  const closeChatMenu = () => {
    setShowActiveChatMenu(false);
    setProjectSectionOpen(false);
  };

  // Close the chat menu on a tap/click anywhere outside it, or on Escape
  useEffect(() => {
    if (!showActiveChatMenu) return;
    const onPointerDown = (e) => {
      if (e.target && e.target.closest && e.target.closest('.active-chat-menu-wrapper')) return;
      closeChatMenu();
    };
    const onKeyDown = (e) => { if (e.key === 'Escape') closeChatMenu(); };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [showActiveChatMenu]);

  const archiveSession = (id) => {
    if (!id) return;
    setArchivedSessionIds(prev => prev.includes(id) ? prev : [...prev, id]);
    if (activeSessionIdRef.current === id) activeSessionIdRef.current = null;
    if (activeSessionId === id) setActiveSessionId(null);
    showNotification('Chat archived');
  };

  const unarchiveSession = (id) => {
    setArchivedSessionIds(prev => prev.filter(x => x !== id));
    showNotification('Chat unarchived');
  };

  // Add the open chat to a project, or remove it if it's already in that project
  const toggleSessionProject = async (sessionId, projId) => {
    if (!sessionId) return;
    const session = sessions.find(s => s.id === sessionId);
    const isLinked = !!session && session.project_id === projId;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz'}/api/sessions/${sessionId}/project`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}` },
        body: JSON.stringify({ project_id: isLinked ? null : projId })
      });
      if (!res.ok) throw new Error('Project update failed');
      setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, project_id: isLinked ? null : projId } : s));
      showNotification(isLinked ? 'Removed from project.' : 'Added to project!');
      closeChatMenu();
    } catch (e) {
      showNotification('Failed to update project.');
    }
  };

  const scrollRAFRef = useRef(null);
  const scrollBtnRef = useRef(null);

  const handleScroll = () => {
    if (!chatBoxRef.current) return;
    if (scrollRAFRef.current) return; // already scheduled for this frame, skip extra work

    scrollRAFRef.current = requestAnimationFrame(() => {
      scrollRAFRef.current = null;
      if (!chatBoxRef.current) return;

      // Remember where they are in this chat so re-entering it restores the same spot
      if (activeSessionIdRef.current) {
        sessionScrollPositions.current[activeSessionIdRef.current] = chatBoxRef.current.scrollTop;
      }

      // Hide immediately while actively scrolling — visual only, does NOT touch
      // showScrollButton state (that state also drives auto-scroll-to-bottom
      // elsewhere, so flipping it mid-scroll was fighting the user's scroll-up)
      if (scrollBtnRef.current) scrollBtnRef.current.classList.add('scroll-btn-hiding');

      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);

      scrollTimeoutRef.current = setTimeout(() => {
        if (!chatBoxRef.current) return;
        const { scrollTop, scrollHeight, clientHeight } = chatBoxRef.current;
        if (scrollBtnRef.current) scrollBtnRef.current.classList.remove('scroll-btn-hiding');
        setShowScrollButton(scrollHeight - scrollTop - clientHeight > 100);
      }, 150);
    });
  };

  const resetStreamWatchdog = () => {
    if (streamWatchdogRef.current) clearTimeout(streamWatchdogRef.current);
    streamWatchdogRef.current = setTimeout(() => {
      console.warn("Stream watchdog: No chunks received for 45s, resetting streaming state.");
      setIsTyping(false);
      setSessions(prev => prev.map(session => {
        if (session.id === activeSessionIdRef.current) {
          return { ...session, messages: session.messages.map(m => ({ ...m, isStreaming: false })) };
        }
        return session;
      }));
      showNotification("Response took too long or connection dropped. Please retry.");
    }, 45000);
  };

  const clearStreamWatchdog = () => {
    if (streamWatchdogRef.current) {
      clearTimeout(streamWatchdogRef.current);
      streamWatchdogRef.current = null;
    }
  };

  const connectWebSocket = () => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "wss://api.davora.xyz/ws/chat";
    ws.current = new WebSocket(wsUrl);
    ws.current.onmessage = (event) => {
      const data = event.data;
      resetStreamWatchdog();
      if (data.includes("quota_error")) {
        clearStreamWatchdog();
        try {
          const quotaData = JSON.parse(data);
          if (quotaData.quota_error) {
            setIsTyping(false);
            let msg = "Usage limit reached.";
            const waitStr = (quotaData.wait_hours && quotaData.wait_hours >= 24)
              ? `${Math.ceil(quotaData.wait_hours / 24)} days`
              : `${quotaData.wait_hours} hours`;

            if (quotaData.quota_error === "UNAUTHORIZED") msg = "Authentication failed. Please log in.";
            else if (quotaData.quota_error === "IMAGE_LIMIT") msg = `Image limit reached for your plan. Resets in ${waitStr} or upgrade.`;
            else if (quotaData.quota_error === "CHAT_LIMIT") msg = `Chat limit reached for your plan. Resets in ${waitStr} or upgrade.`;

            showNotification(msg);
            if (quotaData.quota_error.includes("LIMIT")) {
              setActiveModal("upgrade");
            }
            return;
          }
        } catch (e) { }
      }
      if (data === "[DONE]") {
        clearStreamWatchdog();
        setIsTyping(false);
        setTimeout(() => inputRef.current?.focus(), 100);

        // Auto-update generic title once first substantive AI answer completes
        const allSessions = sessionsRef.current || [];
        const session = allSessions.find(s => s.id === activeSessionIdRef.current);
        if (session && !session.isTemporary) {
          const isGeneric = !session.title || isCasualGreeting(session.title);
          if (isGeneric && session.messages && session.messages.length > 0) {
            const substantiveUser = session.messages.find(m => m.role === 'user' && !isCasualGreeting(m.content));
            if (substantiveUser && substantiveUser.content) {
              const correspAi = session.messages.find(m => m.role === 'ai' && session.messages.indexOf(m) > session.messages.indexOf(substantiveUser));
              generateSmartTitle(session.id, substantiveUser.content, correspAi?.content?.substring(0, 300) || "");
            }
          }
        }

        // Auto-read aloud if enabled
        if (prefs.autoReadAloud) {
          if (session) {
            const lastMsg = session.messages[session.messages.length - 1];
            if (lastMsg && lastMsg.role === "ai") {
              if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
              }
              setSpeakingId(lastMsg.id);
              const token = localStorage.getItem('davora_token') || '';
              const url = `${process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz'}/api/tts?text=${encodeURIComponent(lastMsg.content)}&token=${encodeURIComponent(token)}&voice=${encodeURIComponent(prefs.voiceProfile || 'Alloy')}&ngrok-skip-browser-warning=true`;
              const audio = new Audio(url);
              audioRef.current = audio;
              audio.onended = () => {
                setSpeakingId(null);
              };
              audio.onerror = () => {
                setSpeakingId(null);
              };
              audio.play().catch(err => {
                if (err.name !== 'AbortError') {
                  console.warn("Auto-read audio playback failed:", err);
                }
                setSpeakingId(null);
              });
            }
          }
        }
        return;
      }
      setSessions((prev) => prev.map(session => {
        if (session.id !== activeSessionIdRef.current) return session;
        const newMessages = [...session.messages];
        const lastMsg = newMessages[newMessages.length - 1];
        if (lastMsg && lastMsg.role === "ai" && lastMsg.isStreaming) {
          lastMsg.content += data;
        } else {
          newMessages.push({
            id: Date.now(), role: "ai", content: data, isStreaming: true,
            model: selectedModel,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          });
        }
        return { ...session, messages: newMessages };
      }));
    };
    ws.current.onerror = (err) => {
      console.warn("WebSocket error encountered:", err);
      clearStreamWatchdog();
      setIsTyping(false);
      setSessions(prev => prev.map(session => {
        if (session.id === activeSessionIdRef.current) {
          return { ...session, messages: session.messages.map(m => ({ ...m, isStreaming: false })) };
        }
        return session;
      }));
    };
    ws.current.onclose = () => {
      clearStreamWatchdog();
      setIsTyping(false); // CRITICAL: Reset typing state so the chat can be saved to the database!
      setSessions(prev => prev.map(session => {
        if (session.id === activeSessionIdRef.current) {
          return { ...session, messages: session.messages.map(m => ({ ...m, isStreaming: false })) };
        }
        return session;
      }));
    };
  };

  useEffect(() => {
    connectWebSocket();
    return () => {
      clearStreamWatchdog();
      if (ws.current) ws.current.close();
      if (synthRef.current) synthRef.current.cancel();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const [isOnline, setIsOnline] = useState(true);
  const offlineQueueRef = useRef([]);

  const processOfflineQueue = async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    const savedQueue = localStorage.getItem('davora_offline_queue');
    if (!savedQueue) return;

    let queue = [];
    try {
      queue = JSON.parse(savedQueue);
    } catch (e) {
      queue = [];
    }

    if (queue.length === 0) return;

    showNotification(`Syncing ${queue.length} offline message(s)...`);

    for (const item of queue) {
      if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        ws.current.send(JSON.stringify(item.payload));
      } else {
        connectWebSocket();
        await new Promise(r => setTimeout(r, 1000));
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
          ws.current.send(JSON.stringify(item.payload));
        } else {
          break;
        }
      }

      setSessions(prev => prev.map(s => {
        if (s.id === item.sessionId) {
          return {
            ...s,
            messages: s.messages.map(m => m.id === item.messageId ? { ...m, isPending: false } : m)
          };
        }
        return s;
      }));
    }

    localStorage.removeItem('davora_offline_queue');
    offlineQueueRef.current = [];
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsOnline(navigator.onLine);
      const savedQueue = localStorage.getItem('davora_offline_queue');
      if (savedQueue) {
        try {
          offlineQueueRef.current = JSON.parse(savedQueue);
        } catch (e) {
          offlineQueueRef.current = [];
        }
      }

      const handleOnline = () => {
        setIsOnline(true);
        showNotification("Connection restored. Syncing offline messages...");
        if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
          connectWebSocket();
        }
        setTimeout(() => {
          processOfflineQueue();
        }, 1000);
      };

      const handleOffline = () => {
        setIsOnline(false);
        showNotification("You are offline. Messages will be queued and sent when connection returns.");
      };

      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !prefs.pushNotifications) return;

    const setupPushNotifications = async () => {
      const isNativeMobile = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();

      if (isNativeMobile) {
        try {
          const { PushNotifications } = await import('@capacitor/push-notifications');

          // 1. Request native runtime permissions (Android 13+ POST_NOTIFICATIONS)
          let permStatus = await PushNotifications.checkPermissions();
          if (permStatus.receive === 'prompt' || permStatus.receive === 'prompt-with-rationale') {
            permStatus = await PushNotifications.requestPermissions();
          }

          if (permStatus.receive !== 'granted') {
            console.log("Push notification permission not granted:", permStatus);
            return;
          }

          // 2. Create high-importance Android Notification Channel with sound & vibration
          await PushNotifications.createChannel({
            id: 'davora_default',
            name: 'Davora Alerts',
            description: 'Notifications and messages from Davora',
            importance: 5,
            visibility: 1,
            vibration: true,
            sound: 'default'
          });

          // 3. Set listeners
          await PushNotifications.removeAllListeners();

          await PushNotifications.addListener('registration', async (token) => {
            console.log("Native FCM Registration token:", token.value);
            localStorage.setItem('davora_fcm_token', token.value);
            const userToken = localStorage.getItem('davora_token');
            if (userToken && token.value) {
              try {
                await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/notifications/subscribe', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userToken}`,
                    'ngrok-skip-browser-warning': 'true'
                  },
                  body: JSON.stringify({ token: token.value })
                });
              } catch (err) {
                console.warn("Failed to subscribe FCM token to backend:", err);
              }
            }
          });

          await PushNotifications.addListener('registrationError', (error) => {
            console.error("Push registration error:", error);
          });

          await PushNotifications.addListener('pushNotificationReceived', (notification) => {
            console.log("Push notification received in foreground:", notification);
            if (notification.title || notification.body) {
              showNotification(`${notification.title ? notification.title + ': ' : ''}${notification.body || ''}`);
            }
          });

          // 4. Trigger native FCM registration
          await PushNotifications.register();
        } catch (e) {
          console.warn("Native Push Notifications setup failed:", e);
        }
      } else if ('Notification' in window) {
        // Desktop Browser Web Push
        try {
          const permission = await Notification.requestPermission();
          if (permission === 'granted') {
            const userToken = localStorage.getItem('davora_token');
            const fcmToken = localStorage.getItem('davora_fcm_token') || ('web_push_' + Math.random().toString(36).substring(2, 15));
            localStorage.setItem('davora_fcm_token', fcmToken);
            if (userToken) {
              await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/notifications/subscribe', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${userToken}`,
                  'ngrok-skip-browser-warning': 'true'
                },
                body: JSON.stringify({ token: fcmToken })
              });
            }
          }
        } catch (e) {
          console.warn("Browser push registration error:", e);
        }
      }
    };

    setupPushNotifications();
  }, [prefs.pushNotifications]);

  const triggerBiometricUnlock = async () => {
    if (isBiometricVerifyingRef.current) return;
    isBiometricVerifyingRef.current = true;

    try {
      const isNativeMobile = typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
      if (isNativeMobile) {
        const { NativeBiometric } = await import('@capgo/capacitor-native-biometric');
        const check = await NativeBiometric.isAvailable();
        if (!check || !check.isAvailable) {
          setIsAppLocked(false);
          isBiometricVerifyingRef.current = false;
          return;
        }

        await NativeBiometric.verifyIdentity({
          reason: "Unlock Davora with your biometric identity",
          title: "Davora Locked",
          subtitle: "Confirm your identity",
          description: "Scan your fingerprint or face to open your workspace"
        });

        setIsAppLocked(false);
      } else {
        setIsAppLocked(false);
      }
    } catch (err) {
      console.warn("Biometric verification canceled or failed:", err);
      // Keep isAppLocked = true so the user can tap "Unlock with Biometrics" button
    } finally {
      setTimeout(() => {
        isBiometricVerifyingRef.current = false;
      }, 500);
    }
  };

  // Biometric App Lock on cold start and when returning from background / closing app
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isBiometricActive = localStorage.getItem('davora_biometric_enabled') === 'true';
    const token = localStorage.getItem('davora_token');

    // On cold start: immediately lock and prompt if biometric lock is active
    if (isBiometricActive && token) {
      setIsAppLocked(true);
      setTimeout(() => {
        triggerBiometricUnlock();
      }, 350);
    }

    const handleVisibilityChange = () => {
      const active = localStorage.getItem('davora_biometric_enabled') === 'true' || prefs.biometricLogin;
      const userToken = localStorage.getItem('davora_token');

      if (document.visibilityState === 'hidden') {
        lastHiddenTimeRef.current = Date.now();
      } else if (document.visibilityState === 'visible') {
        const timeInBackground = Date.now() - (lastHiddenTimeRef.current || 0);
        // If app was placed in background for more than 1.5 seconds, re-lock
        if (active && userToken && timeInBackground > 1500 && !isBiometricVerifyingRef.current) {
          setIsAppLocked(true);
          setTimeout(() => {
            triggerBiometricUnlock();
          }, 350);
        }
      }
    };

    const handleResume = () => {
      const active = localStorage.getItem('davora_biometric_enabled') === 'true' || prefs.biometricLogin;
      const userToken = localStorage.getItem('davora_token');
      if (active && userToken && !isBiometricVerifyingRef.current) {
        setIsAppLocked(true);
        setTimeout(() => {
          triggerBiometricUnlock();
        }, 350);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('resume', handleResume);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('resume', handleResume);
    };
  }, [prefs.biometricLogin]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedVersions = localStorage.getItem('davora_canvas_versions');
      if (savedVersions) {
        try {
          setArtifactVersions(JSON.parse(savedVersions));
        } catch (e) { }
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && Object.keys(artifactVersions).length > 0) {
      localStorage.setItem('davora_canvas_versions', JSON.stringify(artifactVersions));
    }
  }, [artifactVersions]);

  const scrollToBottom = (behavior = "smooth") => {
    const scrollMode = typeof behavior === "string" ? behavior : "smooth";
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTo({
        top: chatBoxRef.current.scrollHeight,
        behavior: scrollMode
      });
    } else {
      messagesEndRef.current?.scrollIntoView({ behavior: scrollMode });
    }
  };

  // Entering/switching a chat should never force-jump to the bottom of a chat you're
  // already mid-way through reading. Put it back where you left it. The first time you
  // open a given chat this session, show the latest messages (bottom) like any chat app —
  // there's nothing to "remember" yet, so there's no earlier position to preserve.
  useLayoutEffect(() => {
    const box = chatBoxRef.current;
    if (!box) return;
    const saved = sessionScrollPositions.current[activeSessionId];
    // .chat-box has `scroll-behavior: smooth` in CSS, which animates EVERY scroll change —
    // including this one. Force this specific jump to be instant so opening/switching a
    // chat never shows a visible glide; restore smooth right after for things that should
    // still animate (the down-arrow button, new messages streaming in while you're here).
    const prevScrollBehavior = box.style.scrollBehavior;
    box.style.scrollBehavior = 'auto';
    box.scrollTop = typeof saved === 'number' ? saved : box.scrollHeight;
    box.style.scrollBehavior = prevScrollBehavior;
    const { scrollTop, scrollHeight, clientHeight } = box;
    setShowScrollButton(scrollHeight - scrollTop - clientHeight > 100);
  }, [activeSessionId]);

  // While viewing a chat: follow new messages/streaming down ONLY if already at the bottom.
  // Skipped right after a session switch — the layout effect above already placed the scroll.
  useEffect(() => {
    const sessionJustChanged = prevActiveSessionIdRef.current !== activeSessionId;
    prevActiveSessionIdRef.current = activeSessionId;
    if (sessionJustChanged) return;
    if (!showScrollButton) {
      scrollToBottom("auto");
      return;
    }
    // A short chat that fits on screen never fires a native 'scroll' event (there's no
    // distance to scroll), so the arrow's state otherwise only gets set once, whenever a
    // chat is opened. If that single check landed a moment before the layout fully settled
    // (composer height, safe-area insets, a reply still streaming in), the arrow can get
    // stuck on with nothing left to scroll down to — nothing else re-checks it afterward.
    // This runs on every new message and when streaming finishes, so it self-corrects
    // instead of relying on one snapshot in time.
    const box = chatBoxRef.current;
    if (!box) return;
    const { scrollTop, scrollHeight, clientHeight } = box;
    if (scrollHeight - scrollTop - clientHeight <= 100) setShowScrollButton(false);
  }, [messages, isTyping, showScrollButton, activeSessionId]);

  const createNewSession = (initialMsg) => {
    const isGreeting = isCasualGreeting(initialMsg);
    const title = isGreeting ? 'New Chat' : (initialMsg.length > 32 ? initialMsg.substring(0, 32).trim() + '...' : initialMsg.trim());
    const newId = Date.now().toString();
    const newSession = { id: newId, title: title || 'New Chat', messages: [], isTemporary };

    // Synchronously update refs so beforeunload works immediately even before React re-renders
    activeSessionIdRef.current = newId;
    sessionsRef.current = [newSession, ...(sessionsRef.current || [])];

    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newId);
    return newId;
  };

  const generateSmartTitle = async (sessionId, userPrompt, assistantReply = "") => {
    if (!userPrompt || isTemporary) return;
    if (isCasualGreeting(userPrompt) && (!assistantReply || isCasualGreeting(assistantReply))) return;
    const token = localStorage.getItem('davora_token') || '';
    if (!token) return;

    try {
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/sessions/generate-title', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          session_id: sessionId,
          message: userPrompt,
          assistant_reply: assistantReply
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.title && data.title.trim()) {
          const smartTitle = data.title.trim();
          setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, title: smartTitle } : s));
          if (sessionsRef.current) {
            sessionsRef.current = sessionsRef.current.map(s => s.id === sessionId ? { ...s, title: smartTitle } : s);
          }
        }
      }
    } catch (err) {
      console.warn("Auto title generation error:", err);
    }
  };

  const handleNativeCamera = async () => {
    setShowPlusMenu(false);
    const isNativeMobile = typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
    if (isNativeMobile) {
      try {
        const { Camera, CameraSource, CameraResultType } = await import('@capacitor/camera');
        const image = await Camera.getPhoto({
          quality: 90,
          allowEditing: false,
          resultType: CameraResultType.Uri,
          source: CameraSource.Camera,
        });
        if (image && image.webPath) {
          const res = await fetch(image.webPath);
          const blob = await res.blob();
          const fileName = `camera_${Date.now()}.${image.format || 'jpg'}`;
          const file = new File([blob], fileName, { type: blob.type || 'image/jpeg' });
          handleFileSelect([file]);
        }
      } catch (err) {
        if (!err?.message?.includes('User cancelled') && !err?.message?.includes('cancelled')) {
          console.error("Camera error:", err);
          showNotification("Camera: " + (err.message || "Failed to open camera"));
        }
      }
    } else {
      setTimeout(() => {
        if (cameraInputRef.current) {
          cameraInputRef.current.value = "";
          cameraInputRef.current.click();
        }
      }, 50);
    }
  };

  const handleNativePhotoPicker = async () => {
    setShowPlusMenu(false);
    const isNativeMobile = typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
    if (isNativeMobile) {
      try {
        const { Camera } = await import('@capacitor/camera');
        const result = await Camera.pickImages({
          quality: 90,
          limit: 5,
        });
        if (result && result.photos && result.photos.length > 0) {
          const pickedFiles = [];
          for (let i = 0; i < result.photos.length; i++) {
            const photo = result.photos[i];
            const res = await fetch(photo.webPath);
            const blob = await res.blob();
            const fileName = `photo_${Date.now()}_${i}.${photo.format || 'jpg'}`;
            pickedFiles.push(new File([blob], fileName, { type: blob.type || 'image/jpeg' }));
          }
          handleFileSelect(pickedFiles);
        }
      } catch (err) {
        if (!err?.message?.includes('User cancelled') && !err?.message?.includes('cancelled')) {
          console.error("Photo picker error:", err);
          showNotification("Photos: " + (err.message || "Failed to pick photos"));
        }
      }
    } else {
      setTimeout(() => {
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
          fileInputRef.current.click();
        }
      }, 50);
    }
  };

  const handleFileSelect = async (e) => {
    const files = Array.isArray(e) ? e : Array.from(e?.target?.files || []);
    if (!files.length) return;

    if (attachments.length + files.length > 5) {
      showNotification("You can upload up to 5 files at once.");
      return;
    }

    const ALLOWED_DOC_EXTS = [
      'pdf', 'docx', 'doc', 'txt', 'csv', 'tsv', 'json', 'md', 'markdown',
      'py', 'js', 'ts', 'jsx', 'tsx', 'html', 'htm', 'css', 'scss',
      'sql', 'xml', 'yaml', 'yml', 'log', 'sh', 'env', 'c', 'cpp', 'h',
      'java', 'rs', 'go'
    ];

    const BLOCKED_EXTS = [
      'exe', 'bat', 'cmd', 'com', 'msi', 'bin', 'dll', 'so', 'vbs', 'vbe',
      'scr', 'pif', 'wsf', 'jar', 'apk', 'dmg', 'iso', 'img', 'app', 'sys'
    ];

    const MAX_SIZE = 15 * 1024 * 1024; // 15MB

    const newAttachments = [];
    const itemsToUpload = [];

    for (const file of files) {
      if (file.size > MAX_SIZE) {
        showNotification(`"${file.name}" exceeds the 15MB limit.`);
        continue;
      }

      const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';

      if (BLOCKED_EXTS.includes(ext)) {
        showNotification(`Executable files (.${ext}) are strictly prohibited for security.`);
        continue;
      }

      const isImage = file.type.startsWith('image/');
      const isDoc = ALLOWED_DOC_EXTS.includes(ext);

      if (!isImage && !isDoc) {
        showNotification(`File format (.${ext}) is not supported. Supported: PDF, Word, Text, CSV, JSON, Code.`);
        continue;
      }

      const tempId = 'att_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);
      const attItem = {
        id: tempId,
        file,
        name: file.name,
        size: file.size,
        ext: ext,
        type: isDoc ? 'document' : 'image',
        url: isImage ? URL.createObjectURL(file) : null,
        base64: null,
        fileKey: null,
        publicUrl: null,
        textContent: null,
        uploading: true,
        error: null
      };

      newAttachments.push(attItem);
      itemsToUpload.push(attItem);
    }

    if (newAttachments.length === 0) {
      if (e.target) e.target.value = '';
      return;
    }

    setAttachments(prev => [...prev, ...newAttachments]);
    setShowPlusMenu(false);
    if (e.target) e.target.value = '';
    inputRef.current?.focus();

    // Trigger upload in background for each new item
    itemsToUpload.forEach(async (att) => {
      const token = localStorage.getItem('davora_token') || '';

      if (att.type === 'image') {
        let base64Data = null;
        try {
          base64Data = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (event) => resolve(event.target.result.split(',')[1]);
            reader.readAsDataURL(att.file);
          });

          setAttachments(prev => prev.map(item => item.id === att.id ? { ...item, base64: base64Data } : item));

          const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/images/presigned-url', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({
              filename: att.file.name,
              content_type: att.file.type || 'image/jpeg'
            })
          });

          if (!res.ok) throw new Error("Presigned URL generation failed");
          const data = await res.json();
          const { upload_url, public_url } = data;

          const uploadRes = await fetch(upload_url, {
            method: 'PUT',
            headers: { 'Content-Type': att.file.type || 'image/jpeg' },
            body: att.file
          });

          if (!uploadRes.ok) throw new Error("R2 upload failed");

          setAttachments(prev => prev.map(item => item.id === att.id ? {
            ...item,
            url: public_url,
            publicUrl: public_url,
            uploading: false
          } : item));
        } catch (err) {
          console.error("Image upload error, fallback to legacy base64:", err);
          setAttachments(prev => prev.map(item => item.id === att.id ? {
            ...item,
            url: `data:${att.file.type || 'image/jpeg'};base64,${base64Data}`,
            uploading: false,
            error: "R2 upload failed, using legacy mode"
          } : item));
        }
      } else {
        // Document upload
        let textFallback = null;
        try {
          // Read text files locally for fallback
          if (['txt', 'csv', 'tsv', 'json', 'md', 'markdown', 'py', 'js', 'ts', 'jsx', 'tsx', 'html', 'htm', 'css', 'scss', 'sql', 'xml', 'yaml', 'yml', 'log', 'sh', 'env', 'c', 'cpp', 'h', 'java', 'rs', 'go'].includes(att.ext)) {
            textFallback = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = (event) => resolve(event.target.result);
              reader.readAsText(att.file);
            });
          }

          const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/documents/presigned-url', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({
              filename: att.file.name,
              content_type: att.file.type || 'application/octet-stream',
              file_size: att.file.size
            })
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.detail || "Document upload authorization failed");
          }

          const data = await res.json();
          const { upload_url, public_url, file_key } = data;

          const uploadRes = await fetch(upload_url, {
            method: 'PUT',
            headers: {
              'Content-Type': att.file.type || 'application/octet-stream'
            },
            body: att.file
          });

          if (!uploadRes.ok) throw new Error("Document upload to Cloudflare storage failed");

          setAttachments(prev => prev.map(item => item.id === att.id ? {
            ...item,
            publicUrl: public_url,
            fileKey: file_key,
            textContent: textFallback,
            uploading: false
          } : item));
        } catch (err) {
          console.error("Document upload error:", err);
          if (textFallback) {
            setAttachments(prev => prev.map(item => item.id === att.id ? {
              ...item,
              textContent: textFallback,
              uploading: false,
              error: "Direct text extraction mode"
            } : item));
          } else {
            showNotification(err.message || "Failed to upload document");
            setAttachments(prev => prev.filter(item => item.id !== att.id));
          }
        }
      }
    });
  };

  const triggerSend = (customText = null) => {
    console.log("Davora v3.3 - TriggerSend executing! Fast Save Enabled.");
    const textToSend = customText !== null ? customText : input.trim();
    if ((!textToSend && attachments.length === 0) || !ws.current || isTyping) return;

    const isUploading = attachments.some(a => a.uploading);
    if (isUploading) {
      showNotification("Please wait for files to finish uploading.");
      return;
    }

    if (synthRef.current) synthRef.current.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setSpeakingId(null);

    const imageAttachments = attachments.filter(a => a.type === 'image' || (!a.type && a.url && !a.ext));
    const docAttachments = attachments.filter(a => a.type === 'document' || a.fileKey || a.textContent);

    let targetSessionId = activeSessionId;
    if (!targetSessionId) {
      const fallbackTitle = docAttachments.length > 0 ? docAttachments[0].name : (imageAttachments.length > 0 ? "Image Upload" : "New Chat");
      targetSessionId = createNewSession(textToSend || fallbackTitle);
    }

    const imageUrls = imageAttachments.length > 0 ? JSON.stringify(imageAttachments.map(a => a.publicUrl || a.url).filter(Boolean)) : null;
    const docsData = docAttachments.length > 0 ? JSON.stringify(docAttachments.map(d => ({
      name: d.name,
      size: d.size,
      ext: d.ext,
      file_key: d.fileKey,
      url: d.publicUrl,
      content: d.textContent
    }))) : null;

    const newMessage = {
      id: Date.now(),
      role: "user",
      content: textToSend,
      image_url: imageUrls,
      documents: docsData,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...(typeof navigator !== 'undefined' && !navigator.onLine ? { isPending: true } : {})
    };

    setSessions(prev => prev.map(s => s.id === targetSessionId ? { ...s, messages: [...s.messages, newMessage] } : s));

    const currentSession = sessions.find(s => s.id === targetSessionId) || (sessionsRef.current || []).find(s => s.id === targetSessionId);
    const isFirstMessage = !currentSession || !currentSession.messages || currentSession.messages.length === 0;
    let activeMessages = currentSession ? [...currentSession.messages, newMessage] : [newMessage];

    if (sessionsRef.current) {
      const sIdx = sessionsRef.current.findIndex(s => s.id === targetSessionId);
      if (sIdx !== -1) {
        sessionsRef.current[sIdx] = { ...sessionsRef.current[sIdx], messages: activeMessages };
      }
    }

    const isGenericTitle = (title) => {
      if (!title) return true;
      const lower = title.trim().toLowerCase();
      return isCasualGreeting(title) || lower.length <= 3;
    };

    const shouldGenTitle = !isTemporary && (isFirstMessage || isGenericTitle(currentSession?.title));
    if (shouldGenTitle && !isCasualGreeting(textToSend)) {
      const titlePrompt = textToSend || (docAttachments.length > 0 ? `Analyze ${docAttachments[0].name}` : "Image Upload");
      generateSmartTitle(targetSessionId, titlePrompt);
    }

    if (!isTemporary) {
      const isAuthenticated = document.cookie.includes('davora_auth=1');
      if (isAuthenticated) {
        const token = localStorage.getItem('davora_token') || '';
        const fallbackTitle = docAttachments.length > 0 ? docAttachments[0].name : (imageAttachments.length > 0 ? "Image Upload" : "New Chat");
        fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/sessions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            id: targetSessionId,
            title: currentSession ? currentSession.title : (isCasualGreeting(textToSend) ? "New Chat" : (textToSend.length > 32 ? textToSend.substring(0, 32).trim() + '...' : (textToSend.trim() || fallbackTitle))),
            isTemporary: false,
            messages: activeMessages
          })
        }).catch(err => console.error("Fast save failed", err));
      }
    }

    const payloadObj = {
      message: textToSend,
      history: activeMessages,
      mode: inputMode,
      model: selectedModel,
      isTemporary: isTemporary,
      customInstructions: buildCustomInstructions(targetSessionId),
      baseStyle: prefs.baseStyle,
      characteristicsWarm: prefs.characteristicsWarm,
      characteristicsEnthusiastic: prefs.characteristicsEnthusiastic,
      characteristicsHeaders: prefs.characteristicsHeaders,
      characteristicsEmoji: prefs.characteristicsEmoji,
      fastAnswers: prefs.fastAnswers,
      nickname: prefs.nickname,
      occupation: prefs.occupation,
      aboutYou: prefs.aboutYou,
      referenceMemories: prefs.referenceMemories,
      referenceHistory: prefs.referenceHistory,
      strictMarkdown: prefs.strictMarkdown,
      token: (localStorage.getItem('davora_token') || '')
    };

    if (imageAttachments.length > 0) {
      payloadObj.image_urls = imageAttachments.map(a => a.publicUrl).filter(Boolean);
      payloadObj.image_data_array = imageAttachments.map(a => a.base64).filter(Boolean);
    }

    if (docAttachments.length > 0) {
      payloadObj.documents = docAttachments.map(d => ({
        name: d.name,
        file_key: d.fileKey,
        url: d.publicUrl,
        size: d.size,
        ext: d.ext,
        content: d.textContent
      }));
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const queueItem = {
        sessionId: targetSessionId,
        messageId: newMessage.id,
        payload: payloadObj
      };
      const currentQueue = JSON.parse(localStorage.getItem('davora_offline_queue') || '[]');
      currentQueue.push(queueItem);
      localStorage.setItem('davora_offline_queue', JSON.stringify(currentQueue));
      offlineQueueRef.current = currentQueue;

      setInput("");
      setAttachments([]);
      showNotification("You are offline. Message queued for automatic sync.");
      return;
    }

    setInput("");
    setAttachments([]);
    setIsTyping(true);
    setEditingId(null);
    setIsListening(false);
    resetStreamWatchdog();

    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      connectWebSocket();
      let attempts = 0;
      const checkAndSend = setInterval(() => {
        attempts++;
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
          ws.current.send(JSON.stringify(payloadObj));
          clearInterval(checkAndSend);
        } else if (attempts > 50) {
          clearInterval(checkAndSend);
          clearStreamWatchdog();
          showNotification("Connection timeout. Please try sending again.");
          setIsTyping(false);
        }
      }, 100);
    } else {
      ws.current.send(JSON.stringify(payloadObj));
    }
  };

  const sendMessage = (e) => {
    if (e) e.preventDefault();
    triggerSend();
  };

  const regenerateResponse = () => {
    if (isTyping || messages.length < 2) return;
    const lastUserMsgIndex = messages.map(m => m.role).lastIndexOf('user');
    if (lastUserMsgIndex === -1) return;

    const lastUserMsg = messages[lastUserMsgIndex].content;
    const historyUntilNow = messages.slice(0, lastUserMsgIndex);

    setSessions(prev => prev.map(s => {
      if (s.id !== activeSessionId) return s;
      return { ...s, messages: s.messages.slice(0, lastUserMsgIndex + 1) };
    }));

    setIsTyping(true);
    resetStreamWatchdog();
    if (synthRef.current) synthRef.current.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setSpeakingId(null);

    const jsonPayload = JSON.stringify({
      message: lastUserMsg,
      history: historyUntilNow,
      mode: inputMode,
      model: selectedModel,
      isTemporary: isTemporary,
      customInstructions: buildCustomInstructions(activeSessionId),
      baseStyle: prefs.baseStyle,
      characteristicsWarm: prefs.characteristicsWarm,
      characteristicsEnthusiastic: prefs.characteristicsEnthusiastic,
      characteristicsHeaders: prefs.characteristicsHeaders,
      characteristicsEmoji: prefs.characteristicsEmoji,
      fastAnswers: prefs.fastAnswers,
      nickname: prefs.nickname,
      occupation: prefs.occupation,
      aboutYou: prefs.aboutYou,
      referenceMemories: prefs.referenceMemories,
      referenceHistory: prefs.referenceHistory,
      strictMarkdown: prefs.strictMarkdown,
      token: (localStorage.getItem('davora_token') || '')
    });

    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      connectWebSocket();
      let attempts = 0;
      const checkAndSend = setInterval(() => {
        attempts++;
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
          ws.current.send(jsonPayload);
          clearInterval(checkAndSend);
        } else if (attempts > 50) {
          clearInterval(checkAndSend);
          clearStreamWatchdog();
          showNotification("Connection timeout. Please try sending again.");
          setIsTyping(false);
        }
      }, 100);
    } else {
      ws.current.send(jsonPayload);
    }
  };

  const submitEdit = (id) => {
    if (!editInput.trim() || isTyping) return;
    const msgIndex = messages.findIndex(m => m.id === id);
    if (msgIndex === -1) return;

    setSessions(prev => prev.map(s => {
      if (s.id !== activeSessionId) return s;
      return { ...s, messages: s.messages.slice(0, msgIndex) };
    }));
    triggerSend(editInput.trim());
  };

  const stopGenerating = () => {
    if (ws.current) {
      ws.current.close();
      setIsTyping(false);
      setSessions(prev => prev.map(session => {
        if (session.id === activeSessionId) {
          return { ...session, messages: session.messages.map(m => ({ ...m, isStreaming: false })) };
        }
        return session;
      }));
      setTimeout(() => connectWebSocket(), 500);
    }
  };

  const handleKeyDown = (e) => {
    // Tab to accept autocomplete suggestion
    if (e.key === "Tab" && autoSuggestion) {
      e.preventDefault();
      setInput(autoSuggestion);
      setAutoSuggestion("");
      return;
    }
    if (e.key === "Escape" && autoSuggestion) {
      setAutoSuggestion("");
      return;
    }
    if (prefs.sendOnEnter) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    } else {
      if (e.key === "Enter" && e.shiftKey) { e.preventDefault(); sendMessage(); }
    }
  };

  const toggleVoice = async () => {
    const isNativeMobile = typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();

    if (isNativeMobile) {
      if (isListening) {
        try {
          const { SpeechRecognition } = await import('@capacitor-community/speech-recognition');
          await SpeechRecognition.stop();
        } catch (e) {
          console.error("Stop speech error:", e);
        }
        setIsListening(false);
      } else {
        try {
          const { SpeechRecognition } = await import('@capacitor-community/speech-recognition');

          // Check device speech recognition availability
          try {
            if (typeof SpeechRecognition.available === 'function') {
              const avail = await SpeechRecognition.available();
              if (avail && !avail.available) {
                showNotification("Speech recognition is not available on this device.");
                return;
              }
            }
          } catch (availErr) {
            console.warn("Speech availability check skipped:", availErr);
          }

          // Capacitor 6 runtime permission check & request
          let hasPermission = false;
          try {
            if (typeof SpeechRecognition.checkPermissions === 'function') {
              let perm = await SpeechRecognition.checkPermissions();
              if (perm && perm.speechRecognition === 'granted') {
                hasPermission = true;
              } else if (typeof SpeechRecognition.requestPermissions === 'function') {
                perm = await SpeechRecognition.requestPermissions();
                hasPermission = perm && perm.speechRecognition === 'granted';
              }
            } else if (typeof SpeechRecognition.requestPermissions === 'function') {
              const perm = await SpeechRecognition.requestPermissions();
              hasPermission = perm && perm.speechRecognition === 'granted';
            } else {
              hasPermission = true;
            }
          } catch (permErr) {
            console.warn("Speech permission check error, proceeding to start:", permErr);
            hasPermission = true;
          }

          if (!hasPermission) {
            showNotification("Microphone permission was denied.");
            return;
          }

          setIsListening(true);
          setInput("");

          await SpeechRecognition.removeAllListeners();

          await SpeechRecognition.addListener('partialResults', (data) => {
            if (data && data.matches && data.matches.length > 0) {
              setInput(data.matches[0]);
            }
          });

          await SpeechRecognition.addListener('listeningState', (state) => {
            if (state && (state.status === 'stopped' || state.listening === false)) {
              setIsListening(false);
            }
          });

          await SpeechRecognition.start({
            language: "en-US",
            maxResults: 2,
            prompt: "Listening to your voice...",
            partialResults: true,
            popup: false,
          });
        } catch (err) {
          console.error("Native speech recognition start error:", err);
          showNotification("Microphone error: " + (err.message || "Could not start speech recognition"));
          setIsListening(false);
        }
      }
      return;
    }

    // Web Browser fallback
    if (!recognitionRef.current) {
      showNotification("Voice input not supported in this browser.");
      return;
    }
    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error(err);
      }
      setIsListening(false);
    } else {
      setInput("");
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());
          } catch (micErr) {
            console.warn("getUserMedia failed, trying speech recognition anyway...", micErr);
          }
        }
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error("Speech recognition start error:", err);
        showNotification("Microphone permission is required or not supported in this environment.");
        setIsListening(false);
      }
    }
  };

  const toggleTextToSpeech = async (text, id) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    if (speakingId === id) {
      setSpeakingId(null);
    } else {
      setSpeakingId(id);
      try {
        const token = localStorage.getItem('davora_token') || '';
        const url = `${process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz'}/api/tts?text=${encodeURIComponent(text)}&token=${encodeURIComponent(token)}&voice=${encodeURIComponent(prefs.voiceProfile || 'Alloy')}&ngrok-skip-browser-warning=true`;

        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => {
          setSpeakingId(null);
        };
        audio.onerror = (e) => {
          console.warn("Audio playback error:", e);
          setSpeakingId(null);
        };
        await audio.play();
      } catch (err) {
        console.warn("Audio playback failed:", err);
        showNotification("Failed to play audio read aloud.");
        setSpeakingId(null);
      }
    }
  };

  const clearFeedbackTimers = () => {
    if (feedbackDelayTimeoutRef.current) clearTimeout(feedbackDelayTimeoutRef.current);
    if (feedbackToastTimeoutRef.current) clearTimeout(feedbackToastTimeoutRef.current);
    if (feedbackThumbResetRef.current) clearTimeout(feedbackThumbResetRef.current);
  };

  // Hides the card AND returns the thumb to its outline
  const dismissFeedbackToast = () => {
    clearFeedbackTimers();
    setFeedbackToastId(null);
    setThumbFillId(null);
  };

  const handleRate = (id, rating) => {
    // A thumb that is currently solid means "take my rating back" (no card in that case,
    // and if the card is still waiting to appear it is cancelled).
    const isFilledNow = thumbFillId === id && ratings[id] === rating;
    if (isFilledNow) {
      setRatings(prev => ({ ...prev, [id]: null }));
      dismissFeedbackToast();
      return;
    }
    setRatings(prev => ({ ...prev, [id]: rating }));

    // Thumb turns solid right away; the card shows after 2s and stays for 6s.
    // The card leaves first, then the thumb reverts half a second later.
    clearFeedbackTimers();
    setFeedbackToastId(null);
    setThumbFillId(id);
    feedbackDelayTimeoutRef.current = setTimeout(() => {
      setFeedbackToastId(id);
      feedbackToastTimeoutRef.current = setTimeout(() => {
        setFeedbackToastId(null);
        feedbackThumbResetRef.current = setTimeout(() => setThumbFillId(null), 500);
      }, 6000);
    }, 2000);
  };

  // Clear the feedback timers when leaving the page
  useEffect(() => {
    return () => {
      if (feedbackDelayTimeoutRef.current) clearTimeout(feedbackDelayTimeoutRef.current);
      if (feedbackToastTimeoutRef.current) clearTimeout(feedbackToastTimeoutRef.current);
      if (feedbackThumbResetRef.current) clearTimeout(feedbackThumbResetRef.current);
    };
  }, []);

  // When the card appears under the last message it can land below the visible chat area,
  // so nudge ONLY the chat box down just enough to reveal it.
  useEffect(() => {
    if (feedbackToastId === null || feedbackToastId === undefined) return;
    const frame = requestAnimationFrame(() => {
      const box = chatBoxRef.current;
      const card = document.getElementById(`feedback-toast-${feedbackToastId}`);
      if (!box || !card) return;
      const vv = window.visualViewport;
      const visibleBottom = Math.min(
        box.getBoundingClientRect().bottom,
        vv ? vv.offsetTop + vv.height : window.innerHeight
      );
      const overflow = card.getBoundingClientRect().bottom - visibleBottom + 12;
      if (overflow > 0) box.scrollBy({ top: overflow, behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(frame);
  }, [feedbackToastId]);

  const matchingMessageIndices = findQuery.trim()
    ? messages.reduce((acc, m, idx) => {
      if (m.content && m.content.toLowerCase().includes(findQuery.toLowerCase().trim())) {
        acc.push(idx);
      }
      return acc;
    }, [])
    : [];

  useEffect(() => {
    if (showFindInChat) {
      setTimeout(() => {
        findInputRef.current?.focus();
      }, 100);
    } else {
      setFindQuery("");
      setCurrentFindIndex(0);
    }
  }, [showFindInChat]);

  // Pushes any accidental page-level scroll back to 0 so the Find pill (and header)
  // can never get carried off-screen. Only the chat box is meant to scroll.
  const resetOuterScroll = () => {
    if (typeof window === 'undefined') return;
    let node = chatBoxRef.current ? chatBoxRef.current.parentElement : null;
    while (node) {
      if (node.scrollTop) node.scrollTop = 0;
      if (node.scrollLeft) node.scrollLeft = 0;
      node = node.parentElement;
    }
    if (window.pageYOffset || window.pageXOffset) window.scrollTo(0, 0);
  };

  // Keep the page pinned and track how much of the chat box's bottom edge the keyboard
  // covers, any time the keyboard is up for a reason that matters here: Find in chat, OR
  // just typing a normal message. Without this, the page can drift on its own when the
  // keyboard opens, which eats into how far the chat box can actually scroll — cutting
  // off older messages (an image sent earlier, say) even though nothing looks "stuck".
  // Android resizes the WebView (covered = 0); iOS keeps the layout viewport and only
  // shrinks visualViewport (covered = keyboard).
  useEffect(() => {
    const keyboardMatters = showFindInChat || isComposerFocused;
    if (!keyboardMatters || typeof window === 'undefined') return;
    const vv = window.visualViewport;
    const sync = () => {
      resetOuterScroll();
      const box = chatBoxRef.current;
      if (!box) return;
      const visibleBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
      const covered = Math.max(0, Math.round(box.getBoundingClientRect().bottom - visibleBottom));
      box.style.setProperty('--kb-inset', `${covered}px`);
    };
    sync();
    window.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);
    if (vv) {
      vv.addEventListener('resize', sync);
      vv.addEventListener('scroll', sync);
    }
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      if (vv) {
        vv.removeEventListener('resize', sync);
        vv.removeEventListener('scroll', sync);
      }
      if (chatBoxRef.current) chatBoxRef.current.style.removeProperty('--kb-inset');
    };
  }, [showFindInChat, isComposerFocused]);

  // Jump to the active match by scrolling ONLY the chat box (never scrollIntoView,
  // which also scrolls the page/ancestors and dragged the Find pill off-screen).
  useEffect(() => {
    if (!showFindInChat || matchingMessageIndices.length === 0) return;
    const clampedIndex = Math.min(currentFindIndex, matchingMessageIndices.length - 1);
    const msgIndex = matchingMessageIndices[clampedIndex];
    const targetMsg = messages[msgIndex];
    if (!targetMsg) return;
    const targetId = targetMsg.id || msgIndex;

    const frame = requestAnimationFrame(() => {
      const box = chatBoxRef.current;
      const el = document.getElementById(`msg-node-${targetId}`);
      if (!box || !el) return;

      const boxRect = box.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const vv = window.visualViewport;
      const vvTop = vv ? vv.offsetTop : 0;
      const vvBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;

      // The part of the chat box the user can actually see (above the keyboard)
      const visibleTop = Math.max(boxRect.top, vvTop);
      const visibleBottom = Math.min(boxRect.bottom, vvBottom);
      const visibleHeight = visibleBottom - visibleTop;
      if (visibleHeight <= 0) return;

      // Centre short messages; for tall ones, line up the top with a little breathing room
      const margin = 16;
      const desiredTop = elRect.height > visibleHeight - margin * 2
        ? visibleTop + margin
        : visibleTop + (visibleHeight - elRect.height) / 2;

      const elTopInContent = elRect.top - boxRect.top + box.scrollTop;
      const nextScrollTop = elTopInContent - (desiredTop - boxRect.top);
      box.scrollTo({ top: Math.max(0, nextScrollTop), behavior: 'smooth' });
    });

    return () => cancelAnimationFrame(frame);
  }, [currentFindIndex, findQuery]);

  const handleNextFind = () => {
    if (matchingMessageIndices.length === 0) return;
    setCurrentFindIndex(prev => (prev + 1) % matchingMessageIndices.length);
  };

  const handlePrevFind = () => {
    if (matchingMessageIndices.length === 0) return;
    setCurrentFindIndex(prev => (prev - 1 + matchingMessageIndices.length) % matchingMessageIndices.length);
  };

  const handleFindKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey) {
        handlePrevFind();
      } else {
        handleNextFind();
      }
    } else if (e.key === 'Escape') {
      setShowFindInChat(false);
    }
  };

  const startNewChat = () => {
    if (isTyping) return;
    setActiveSessionId(null);
    setTimeout(() => inputRef.current?.focus(), 100);
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const deleteSession = (e, id) => {
    e.stopPropagation();
    setDeleteConfirm({ type: 'single', id });
  };

  const saveRename = (e, id) => {
    e.stopPropagation();
    if (renameInput.trim()) {
      const newTitle = renameInput.trim();
      setSessions(prev => {
        const newSessions = prev.map(s => s.id === id ? { ...s, title: newTitle } : s);

        // Sync the renamed session directly to the DB
        const renamedSession = newSessions.find(s => s.id === id);
        if (renamedSession && !renamedSession.isTemporary) {
          const token = (localStorage.getItem('davora_token') || '');
          if (token) {
            fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/sessions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`, 'ngrok-skip-browser-warning': 'true' },
              body: JSON.stringify(renamedSession)
            }).catch(err => console.error("Rename sync error", err));
          }
        }
        return newSessions;
      });
      showNotification("Chat renamed");
    }
    setRenamingId(null);
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showNotification("Copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const mockAttach = () => {
    showNotification("Attachments will be available soon.");
  };

  const clearAllChats = () => {
    setDeleteConfirm({ type: 'all' });
  };

  const executeDelete = () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.type === 'single') {
      const id = deleteConfirm.id;

      // Update refs synchronously to prevent race conditions during beforeunload or auto-sync
      if (activeSessionIdRef.current === id) {
        activeSessionIdRef.current = null;
      }
      if (sessionsRef.current) {
        sessionsRef.current = sessionsRef.current.filter(s => s.id !== id);
      }

      setSessions(prev => prev.filter(s => s.id !== id));
      setArchivedSessionIds(prev => prev.filter(x => x !== id));
      if (activeSessionId === id) setActiveSessionId(null);
      showNotification("Chat deleted");
      const token = (localStorage.getItem('davora_token') || '');
      fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz'}/api/sessions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'ngrok-skip-browser-warning': 'true' },
        keepalive: true
      }).catch(err => console.error("Delete sync error", err));
    } else if (deleteConfirm.type === 'all') {
      // Update refs synchronously to prevent race conditions during beforeunload or auto-sync
      activeSessionIdRef.current = null;
      sessionsRef.current = [];

      setSessions([]);
      setArchivedSessionIds([]);
      setActiveSessionId(null);
      showNotification("All chats cleared");
      setShowSettings(false);
      const token = (localStorage.getItem('davora_token') || '');
      fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/sessions/all', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'ngrok-skip-browser-warning': 'true' },
        keepalive: true
      }).catch(err => console.error("Clear all sync error", err));
    }
    setDeleteConfirm(null);
  };



  return (
    <div className={`app-layout font-size-${prefs.fontSize} ${isTyping ? 'ambient-focus' : ''} ${isTemporary ? 'incognito-theme' : ''}`}>

      {/* Toast Notification */}
      <div className={`toast-notification ${toast ? 'show' : ''}`}>
        {toast}
      </div>

      {/* Sidebar for Chat History */}
      <aside
        className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}
        onTouchStart={(e) => {
          sidebarTouchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchMove={(e) => {
          if (!sidebarTouchStartRef.current) return;
          const currentX = e.touches[0].clientX;
          const diffX = sidebarTouchStartRef.current.x - currentX;
          if (diffX > 40) {
            setSidebarOpen(false);
          }
        }}
      >
        <div className="sidebar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="flex items-center" style={{ color: 'var(--text-primary)', display: 'flex', gap: '8px' }}>
            {logoUrl ? <img src={logoUrl} alt="Davora Logo" style={{ width: 22, height: 22, objectFit: 'contain', borderRadius: '50%' }} /> : <Bot size={22} />}
          </div>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <Search size={18} className="hover-white" onClick={() => {
              const el = document.querySelector('.sidebar-search-wrapper');
              if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
            }} />
            <PanelLeftClose size={18} className="hover-white" onClick={() => setSidebarOpen(false)} />
          </div>
        </div>

        <div className="sidebar-search-wrapper" style={{ padding: '0 12px', marginBottom: '8px', display: 'none' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-secondary)' }} />
            <input
              type="text"
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="sidebar-search-input"
              style={{ width: '100%', background: 'var(--bg-secondary)', border: '1px solid transparent', color: 'var(--text-primary)', padding: '6px 12px 6px 32px', borderRadius: '8px', fontSize: '0.85rem', outline: 'none' }}
            />
          </div>
        </div>

        <div className="sidebar-nav-group">
          <button className="sidebar-nav-btn new-chat-btn" onClick={startNewChat} disabled={isTyping}>
            <Edit2 size={22} strokeWidth={2.2} /> New chat
          </button>
          <button className="sidebar-nav-btn" onClick={() => setActiveModal('library')}>
            <FolderKanban size={22} strokeWidth={2.2} /> Library
          </button>
          <button className="sidebar-nav-btn" onClick={() => setActiveModal('projects')}>
            <Folder size={22} strokeWidth={2.2} /> Projects
          </button>
          <button className="sidebar-nav-btn" onClick={() => setActiveModal('apps')}>
            <Compass size={22} strokeWidth={2.2} /> Apps
          </button>
          <button className="sidebar-nav-btn" onClick={() => setActiveModal('codex')}>
            <Code size={22} strokeWidth={2.2} /> Codex
          </button>
        </div>

        <div className="sidebar-history">
          <p className="sidebar-label">Recents</p>
          {filteredSessions.length === 0 && <p className="sidebar-empty">No chats found.</p>}
          {filteredSessions.map(session => (
            <div
              key={session.id}
              className={`history-item ${activeSessionId === session.id ? 'active' : ''}`}
              onClick={() => { if (renamingId !== session.id) openSession(session.id); }}
            >
              {renamingId === session.id ? (
                <input
                  autoFocus
                  type="text"
                  value={renameInput}
                  onChange={(e) => setRenameInput(e.target.value)}
                  onBlur={(e) => saveRename(e, session.id)}
                  onKeyDown={(e) => { if (e.key === 'Enter') saveRename(e, session.id); }}
                  className="rename-input"
                />
              ) : lockedSessionIds.includes(session.id) && !unlockedThisSessionRef.current.has(session.id) ? (
                <span className="history-title" style={{ color: 'var(--text-tertiary, #8e8e93)', fontStyle: 'italic' }}>Locked chat</span>
              ) : (
                <span className="history-title">{session.title}</span>
              )}

              {lockedSessionIds.includes(session.id) && <Lock size={12} className="locked-indicator ml-1" style={{ color: 'var(--text-tertiary, #8e8e93)' }} />}
              {pinnedSessionIds.includes(session.id) && <Pin size={12} className="pinned-indicator text-purple-500 ml-1" />}

              {renamingId !== session.id && (
                <div className="history-actions">
                  <button onClick={(e) => togglePin(e, session.id)} className="action-icon-btn" title="Pin Chat">
                    <Pin size={14} />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setRenamingId(session.id); setRenameInput(session.title); }} className="action-icon-btn" title="Rename">
                    <Pencil size={14} />
                  </button>
                  <button onClick={(e) => deleteSession(e, session.id)} className="action-icon-btn delete" title="Delete">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          ))}
          {archivedSessions.length > 0 && (
            <button className="sidebar-nav-btn" style={{ marginTop: '12px' }} onClick={() => setActiveModal('archived')}>
              <Archive size={16} /> Archived chats ({archivedSessions.length})
            </button>
          )}
        </div>

        <div className="sidebar-footer" style={{ position: 'relative' }}>
          {showProfileMenu && (
            <div className="profile-popover">
              <div className="popover-header">
                <div className="user-avatar-small" style={{ background: 'var(--user-avatar-bg, #f87171)' }}>
                  {prefs.profilePictureUrl ? (
                    <img src={prefs.profilePictureUrl} alt="User Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    userEmail ? userEmail.substring(0, 2).toUpperCase() : 'U'
                  )}
                </div>
                <div className="popover-user-info">
                  <span className="user-name">{userEmail.split('@')[0] || "User"}</span>
                  <span className="user-plan">{subscriptionPlan.replace("Davora ", "")}</span>
                </div>
              </div>
              <div className="popover-menu">
                <button className="popover-item" onClick={() => { setShowProfileMenu(false); setActiveModal('upgrade'); }}>
                  <Sparkles size={16} /> {(!subscriptionPlan || subscriptionPlan.includes("Free")) ? "Upgrade plan" : "Manage subscription"}
                </button>
                <button className="popover-item" onClick={() => { setShowProfileMenu(false); setShowSettings(true); setSettingsTab('Personalization'); setMobileSettingsView('pane'); }}><Smile size={16} /> Personalization</button>
                <button className="popover-item" onClick={() => { setShowProfileMenu(false); setShowSettings(true); setSettingsTab('Account'); setMobileSettingsView('pane'); }}><User size={16} /> Profile</button>
                <button className="popover-item" onClick={() => { setShowProfileMenu(false); setShowSettings(true); setSettingsTab('General'); setMobileSettingsView('menu'); }}><Settings size={16} /> Settings</button>
                <div className="popover-divider"></div>
                <button className="popover-item"><TriangleAlert size={16} /> Help</button>
                <button className="popover-item" onClick={() => { document.cookie = "davora_auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.davora.xyz;"; const baseDomain = window.location.host.replace(/^(chat\.|login\.|signup\.|www\.)/, ''); window.location.href = `${window.location.protocol}//login.${baseDomain}`; }}><LogOut size={16} /> Log out</button>
              </div>
            </div>
          )}
          <button onClick={() => setShowProfileMenu(!showProfileMenu)} className="user-profile-btn" style={{ display: 'flex', alignItems: 'center', width: '100%', padding: '12px', gap: '12px', background: 'transparent', border: 'none', cursor: 'pointer', borderRadius: '8px' }}>
            <div className="user-avatar-small" style={{ width: '32px', height: '32px', background: 'var(--user-avatar-bg, #f87171)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '600' }}>
              {prefs.profilePictureUrl ? (
                <img src={prefs.profilePictureUrl} alt="User Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                userEmail ? userEmail.substring(0, 2).toUpperCase() : 'U'
              )}
            </div>
            <div className="user-info" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', flex: 1, overflow: 'hidden' }}>
              <span className="user-name" style={{ color: 'var(--text-primary)', fontWeight: '600', fontSize: '0.85rem', width: '100%', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{userEmail.split('@')[0] || "User"}</span>
              <span className="user-plan" style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{subscriptionPlan.replace("Davora ", "")}</span>
            </div>
            {(!subscriptionPlan || subscriptionPlan.includes("Free")) && (
              <div className="upgrade-pill" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', padding: '4px 10px', borderRadius: '16px', fontSize: '0.75rem', fontWeight: '500' }}>
                Upgrade
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay — tap anywhere to close */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          onTouchStart={(e) => {
            sidebarTouchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchMove={(e) => {
            if (!sidebarTouchStartRef.current) return;
            const currentX = e.touches[0].clientX;
            const diffX = sidebarTouchStartRef.current.x - currentX;
            if (diffX > 40) {
              setSidebarOpen(false);
            }
          }}
        />
      )}

      {/* Main Chat Area */}
      <div className={`main-content ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>

        {/* Header */}
        <header className={`header${showActiveChatMenu ? ' chat-menu-is-open' : ''}`}>
          <div className="logo-section">
            <button onClick={() => setSidebarOpen(v => !v)} className="icon-action-btn toggle-sidebar-btn" title={sidebarOpen ? "Close Sidebar" : "Open Sidebar"}>
              <span className={`hamburger-wrap ${sidebarOpen ? 'is-open' : ''}`} style={{ display: 'inline-flex', transition: 'transform 0.3s ease', transform: sidebarOpen ? 'rotate(90deg)' : 'rotate(0deg)' }}>
                {sidebarOpen ? <X size={32} /> : (
                <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
                  <line x1="7" y1="16" x2="37" y2="16" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
                  <line x1="7" y1="28" x2="25" y2="28" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
                </svg>
              )}
              </span>
            </button>
            {(!subscriptionPlan || subscriptionPlan.includes("Free")) ? (
              <button className="header-upgrade-pill" onClick={() => setActiveModal("upgrade")} title="Upgrade plan">
                Upgrade
              </button>
            ) : (
              <span className="header-plan-badge">
                <ShieldCheck size={13} />
                <span>{subscriptionPlan}</span>
              </span>
            )}
          </div>
          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {messages.length === 0 ? (
              <button
                className={`temporary-chat-toggle ${isTemporary ? 'active' : ''}`}
                onClick={() => {
                  const targetState = !isTemporary;
                  setIsTemporary(targetState);
                  if (targetState) {
                    const seen = localStorage.getItem('davora_seen_private_onboarding');
                    if (!seen) {
                      setShowPrivateOnboarding(true);
                    }
                  }
                }}
                title="Temporary Chat (Incognito)"
              >
                <Ghost size={14} /> <span className="hide-on-mobile">{isTemporary ? 'Incognito' : 'Standard'}</span>
              </button>
            ) : (
              <div className="header-chat-actions-capsule">
                <button
                  className="icon-action-btn header-capsule-action-btn"
                  onClick={startNewChat}
                  disabled={isTyping}
                  title="New chat"
                >
                  <SquarePen size={20} strokeWidth={2.8} />
                </button>
                <div className="active-chat-menu-wrapper" style={{ position: 'relative' }}>
                  <button
                    className="icon-action-btn header-capsule-action-btn"
                    onClick={() => { setProjectSectionOpen(false); setShowActiveChatMenu(!showActiveChatMenu); }}
                    title="More actions"
                  >
                    <MoreVertical size={20} strokeWidth={3} />
                  </button>

                  {showActiveChatMenu && (
                    <div className="chat-menu-card" role="menu">
                      <div className="chat-menu-title">{(activeSession && activeSession.title) || 'Chat'}</div>
                      <button
                        className="chat-menu-item"
                        onClick={() => { closeChatMenu(); setActiveModal('share'); }}
                      >
                        <Share2 size={22} strokeWidth={2.25} />
                        <span>Share</span>
                      </button>
                      <button
                        className="chat-menu-item"
                        onClick={(e) => { togglePin(e, activeSessionId); closeChatMenu(); }}
                      >
                        <Pin size={22} strokeWidth={2.25} style={{ color: pinnedSessionIds.includes(activeSessionId) ? '#a855f7' : 'inherit', transform: 'rotate(40deg)' }} />
                        <span>{pinnedSessionIds.includes(activeSessionId) ? 'Unpin' : 'Pin'}</span>
                      </button>
                      <button
                        className="chat-menu-item"
                        onClick={() => { toggleLock(null, activeSessionId); closeChatMenu(); }}
                      >
                        <Lock size={22} strokeWidth={2.25} style={{ color: lockedSessionIds.includes(activeSessionId) ? '#a855f7' : 'inherit' }} />
                        <span>{lockedSessionIds.includes(activeSessionId) ? 'Unlock chat' : 'Lock chat'}</span>
                      </button>

                      <button
                        ref={projectRowRef}
                        className="chat-menu-item"
                        onClick={() => {
                          if (!projectSectionOpen && projectRowRef.current) {
                            setProjectPopoverTop(projectRowRef.current.offsetTop);
                          }
                          setProjectSectionOpen(v => !v);
                        }}
                        aria-expanded={projectSectionOpen}
                      >
                        <FolderPlus size={22} strokeWidth={2.25} />
                        <span>Add to project</span>
                        <ChevronDown size={15} className="chat-menu-chevron" />
                      </button>

                      <button
                        className="chat-menu-item"
                        onClick={() => {
                          setShowFindInChat(true);
                          closeChatMenu();
                          if (inputRef.current) inputRef.current.blur();
                        }}
                      >
                        <Search size={22} strokeWidth={2.25} />
                        <span>Find in chat</span>
                      </button>
                      <button
                        className="chat-menu-item"
                        onClick={() => {
                          if (archivedSessionIds.includes(activeSessionId)) unarchiveSession(activeSessionId);
                          else archiveSession(activeSessionId);
                          closeChatMenu();
                        }}
                      >
                        <Archive size={22} strokeWidth={2.25} />
                        <span>{archivedSessionIds.includes(activeSessionId) ? 'Unarchive' : 'Archive'}</span>
                      </button>
                      <button
                        className="chat-menu-item danger"
                        onClick={(e) => { deleteSession(e, activeSessionId); closeChatMenu(); }}
                      >
                        <Trash2 size={22} strokeWidth={2.25} />
                        <span>Delete</span>
                      </button>
                    </div>
                  )}

                  {showActiveChatMenu && projectSectionOpen && (
                    <>
                      <div className="chat-menu-dim" onClick={() => setProjectSectionOpen(false)} />
                      <div className="chat-menu-popover" role="menu" style={{ top: projectPopoverTop }}>
                        <button className="chat-menu-item chat-menu-item-lg chat-menu-popover-header" onClick={() => setProjectSectionOpen(false)}>
                          <FolderPlus size={20} />
                          <span>Add to project</span>
                          <ChevronUp size={18} className="chat-menu-chevron" />
                        </button>
                        {projectsList.length > 0 && (
                          <div className="chat-menu-divider" />
                        )}
                        {projectsList.map(proj => (
                          <button
                            key={proj.id}
                            className="chat-menu-item chat-menu-item-lg"
                            onClick={() => toggleSessionProject(activeSessionId, proj.id)}
                          >
                            <ProjectIcon name={projectMeta[proj.id] && projectMeta[proj.id].icon} size={20} />
                            <span>{proj.name}</span>
                            {activeSession && activeSession.project_id === proj.id && <Check size={18} className="chat-menu-chevron" />}
                          </button>
                        ))}
                        {projectsList.length === 0 && <div className="chat-menu-divider" />}
                        <button
                          className="chat-menu-item chat-menu-item-lg"
                          onClick={() => { closeChatMenu(); setActiveModal('projects'); }}
                        >
                          <FolderPlus size={20} />
                          <span>{projectsList.length > 0 ? 'New project' : 'Create a project'}</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Find In Chat Toolbar - ChatGPT-style full-width bar */}
        {showFindInChat && (
          <div className="find-in-chat-bar">
            <button
              type="button"
              onClick={() => setShowFindInChat(false)}
              className="find-back-btn"
              title="Close (Esc)"
              aria-label="Close search"
            >
              <ChevronLeft size={20} />
            </button>
            <input
              ref={findInputRef}
              type="text"
              placeholder="Search in chat"
              value={findQuery}
              onChange={(e) => {
                setFindQuery(e.target.value);
                setCurrentFindIndex(0);
              }}
              onKeyDown={handleFindKeyDown}
              className="find-in-chat-input"
            />
            <div className="find-actions">
              {findQuery && (
                <span className="find-count">
                  {matchingMessageIndices.length > 0 ? `${currentFindIndex + 1} of ${matchingMessageIndices.length}` : '0 of 0'}
                </span>
              )}
              <button
                type="button"
                onClick={handleNextFind}
                onMouseDown={(e) => e.preventDefault()}
                disabled={matchingMessageIndices.length <= 1}
                className="find-nav-btn"
                title="Next match (Enter)"
                aria-label="Next match"
              >
                <ChevronDown size={18} className="dropdown-chevron" />
              </button>
              <button
                type="button"
                onClick={handlePrevFind}
                onMouseDown={(e) => e.preventDefault()}
                disabled={matchingMessageIndices.length <= 1}
                className="find-nav-btn"
                title="Previous match (Shift+Enter)"
                aria-label="Previous match"
              >
                <ChevronUp size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Chat Box */}
        <main className={`chat-box${(showFindInChat || isComposerFocused) ? ' keyboard-open' : ''}`} ref={chatBoxRef} onScroll={handleScroll}>
          {messages.length === 0 && (
            <div className="welcome-screen" style={isTemporary ? { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: '24px' } : {}}>
              {isTemporary ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', maxWidth: '640px', width: '100%', margin: '0 auto', textAlign: 'center' }}>
                  <h1 style={{ fontSize: '2.2rem', fontWeight: '500', color: 'var(--text-primary)', letterSpacing: '-0.03em', margin: '8px 0 0' }}>Temporary Chat</h1>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', margin: '0 0 24px', opacity: 0.85 }}>
                    This chat won't appear in history or be used to train our models. For safety purposes, we may keep a copy of this chat for up to 30 days.
                  </p>
                </div>
              ) : (
                <>
                  <div className="welcome-icon" style={{ marginBottom: '16px' }}>
                    {logoUrl ? <img src={logoUrl} alt="Davora" style={{ width: 64, height: 64, objectFit: 'contain', borderRadius: '50%' }} /> : <Bot size={64} strokeWidth={1.5} />}
                  </div>
                  <h2 style={{ textAlign: 'center', transition: 'opacity 0.3s ease-in', marginBottom: '32px' }}>{greeting}</h2>
                  <div className="suggestion-chips">
                    {visibleSuggestions.map((s, idx) => (
                      <button key={idx} className="suggestion-chip" onClick={() => triggerSend(s.text)}>
                        {s.icon} {s.text}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {messages.map((msg, index) => {
            const isMatch = showFindInChat && findQuery.trim() && msg.content && msg.content.toLowerCase().includes(findQuery.toLowerCase().trim());
            const isActiveMatch = isMatch && matchingMessageIndices[currentFindIndex] === index;

            return (
              <div
                key={msg.id || index}
                id={`msg-node-${msg.id || index}`}
                className={`message-row ${msg.role === 'user' ? 'row-user' : 'row-ai'} ${longPressMessageId === msg.id ? 'long-pressed' : ''} ${isMatch ? (isActiveMatch ? 'find-active-match' : 'find-match') : ''}`}
                onTouchStart={(e) => handleTouchStart(msg.id, e)}
                onTouchEnd={handleTouchEnd}
                onTouchMove={handleTouchMove}
              >


                <div className={`message-bubble-wrapper ${msg.role === 'user' ? 'wrapper-user' : 'wrapper-ai'}`}>
                  {msg.role === 'user' && msg.documents && (
                    <div className="user-doc-attachments" style={{ marginBottom: (msg.content || msg.image_url) ? '8px' : '0', display: 'flex', flexDirection: 'column', gap: '6px', width: '100%', maxWidth: '350px' }}>
                      {(() => {
                        try {
                          const parsedDocs = typeof msg.documents === 'string' ? JSON.parse(msg.documents) : msg.documents;
                          if (Array.isArray(parsedDocs)) {
                            return parsedDocs.map((doc, dIdx) => (
                              <div key={dIdx} className="message-doc-chip" style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '10px',
                                padding: '8px 12px',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '10px',
                                width: '100%'
                              }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                                  <div style={{ padding: '6px', borderRadius: '6px', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    {getDocIcon(doc.ext, 18)}
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                    <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                      {doc.name}
                                    </span>
                                    {doc.size && (
                                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                                        {formatFileSize(doc.size)}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                {doc.url && (
                                  <a
                                    href={doc.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ color: 'var(--text-secondary)', padding: '4px', display: 'flex', alignItems: 'center', borderRadius: '4px', flexShrink: 0 }}
                                    title="Download / View document"
                                  >
                                    <Download size={14} />
                                  </a>
                                )}
                              </div>
                            ));
                          }
                        } catch (e) { }
                        return null;
                      })()}
                    </div>
                  )}
                  {msg.role === 'user' && msg.image_url && (
                    <div className="user-image-attachments" style={{ marginBottom: msg.content ? '8px' : '0', display: 'flex', justifyContent: 'flex-end', width: '100%', maxWidth: '350px' }}>
                      {(() => {
                        try {
                          const parsed = JSON.parse(msg.image_url);
                          if (Array.isArray(parsed) && parsed.length > 0) {
                            const count = parsed.length;
                            let gridStyle = { display: 'grid', gap: '8px', width: '100%' };
                            let imgStyle = { width: '100%', borderRadius: '16px', objectFit: 'cover', cursor: 'zoom-in', transition: 'transform 0.15s ease', display: 'block' };

                            if (count === 1) {
                              gridStyle.gridTemplateColumns = '1fr';
                              imgStyle.maxHeight = '280px';
                              imgStyle.objectFit = 'contain';
                              imgStyle.width = 'auto';
                              imgStyle.maxWidth = '100%';
                            } else if (count === 2) {
                              gridStyle.gridTemplateColumns = 'repeat(2, 1fr)';
                              imgStyle.aspectRatio = '16 / 10';
                              imgStyle.maxHeight = '200px';
                            } else {
                              gridStyle.gridTemplateColumns = 'repeat(3, 1fr)';
                              imgStyle.aspectRatio = '1 / 1';
                              imgStyle.maxHeight = '150px';
                            }

                            return (
                              <div style={gridStyle}>
                                {parsed.map((img, i) => (
                                  <img
                                    key={i}
                                    src={img}
                                    alt="Attached image"
                                    onClick={() => setActiveLightboxImg(img)}
                                    className="chat-attached-image"
                                    style={imgStyle}
                                  />
                                ))}
                              </div>
                            );
                          }
                        } catch (e) { }
                        return (
                          <img
                            src={msg.image_url}
                            alt="Attached image"
                            onClick={() => setActiveLightboxImg(msg.image_url)}
                            style={{
                              maxWidth: '100%',
                              maxHeight: '280px',
                              objectFit: 'contain',
                              borderRadius: '16px',
                              cursor: 'zoom-in',
                              display: 'block'
                            }}
                          />
                        );
                      })()}
                    </div>
                  )}

                  {(msg.role !== 'user' || msg.content || editingId === msg.id) && (
                    <div
                      className={`message-bubble ${msg.role === 'user' ? 'bubble-user' : 'bubble-ai'}`}
                      onClick={() => {
                        if (msg.role === 'user' && !editingId) {
                          setActiveUserToolbarId(prev => prev === msg.id ? null : msg.id);
                        }
                      }}
                    >
                      {msg.role === 'user' ? (
                        editingId === msg.id ? (
                          <div className="edit-mode-box">
                            <TextareaAutosize
                              value={editInput}
                              onChange={(e) => setEditInput(e.target.value)}
                              className="edit-textarea"
                            />
                            <div className="edit-actions">
                              <button onClick={() => setEditingId(null)} className="edit-cancel">Cancel</button>
                              <button onClick={() => submitEdit(msg.id)} className="edit-save">Resubmit Prompt</button>
                            </div>
                          </div>
                        ) : (
                          (() => {
                            const isLong = (msg.content || '').length > 350 || (msg.content || '').split('\n').length > 7;
                            const isExpanded = expandedUserMsgIds.includes(msg.id);

                            return (
                              <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                                <div className={`user-text-container ${isLong && !isExpanded ? 'collapsed' : ''}`}>
                                  <p className="user-text" style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: 0 }}>
                                    {msg.content}
                                    {msg.isPending && (
                                      <span title="Pending connection sync" style={{ opacity: 0.5, display: 'inline-flex', alignItems: 'center' }}>
                                        <Clock size={14} style={{ animation: 'spin 2s linear infinite' }} />
                                      </span>
                                    )}
                                  </p>
                                  {isLong && !isExpanded && <div className="user-text-fade-overlay" />}
                                </div>
                                {isLong && (
                                  <button
                                    type="button"
                                    className="user-expand-toggle-btn"
                                    style={{ background: 'transparent', border: 'none', outline: 'none', padding: '4px 2px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                                    title={isExpanded ? "Collapse" : "Expand"}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setExpandedUserMsgIds(prev =>
                                        prev.includes(msg.id) ? prev.filter(id => id !== msg.id) : [...prev, msg.id]
                                      );
                                    }}
                                  >
                                    <ChevronDown size={14} style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
                                  </button>
                                )}
                              </div>
                            );
                          })()
                        )
                      ) : (
                        <div className="markdown-body">

                          {(() => {
                            let contentToRender = msg.content || '';
                            let thinkContent = '';
                            const thinkMatch = contentToRender.match(/<think>([\s\S]*?)(<\/think>|$)/);
                            if (thinkMatch) {
                              thinkContent = thinkMatch[1].trim();
                              contentToRender = contentToRender.replace(/<think>[\s\S]*?(<\/think>|$)/, '');
                            }

                            return (
                              <>
                                {thinkContent && (
                                  <details className="reasoning-path" open={!contentToRender.trim()}>
                                    <summary><BrainCircuit size={14} className="text-purple-400" /> Deep Think Process</summary>
                                    <div className="reasoning-content">{thinkContent}</div>
                                  </details>
                                )}
                                {contentToRender.trim() && (
                                  <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                      img({ node, src, alt, ...props }) {
                                        return (
                                          <div className="generated-artwork-card">
                                            <div className="artwork-image-container">
                                              <img
                                                src={src}
                                                alt={alt || "Davora Studio artwork"}
                                                onClick={() => setActiveLightboxImg(src)}
                                                className="generated-artwork-img"
                                                loading="lazy"
                                              />
                                              <div className="artwork-overlay-badge">
                                                <Sparkles size={12} /> Davora Studio
                                              </div>
                                              <div className="artwork-hover-actions">
                                                <button
                                                  type="button"
                                                  className="artwork-action-btn"
                                                  title="Download artwork"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    const link = document.createElement('a');
                                                    link.href = src;
                                                    link.target = '_blank';
                                                    link.download = `davora-artwork-${Date.now()}.jpg`;
                                                    document.body.appendChild(link);
                                                    link.click();
                                                    document.body.removeChild(link);
                                                    showNotification("Downloading artwork...");
                                                  }}
                                                >
                                                  <Download size={15} />
                                                </button>
                                                <button
                                                  type="button"
                                                  className="artwork-action-btn"
                                                  title="View Fullscreen"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveLightboxImg(src);
                                                  }}
                                                >
                                                  <Telescope size={15} />
                                                </button>
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      },
                                      code({ node, inline, className, children, ...props }) {
                                        const match = /language-(\w+)/.exec(className || '');
                                        return !inline && match ? (
                                          <div className="code-block-wrapper">
                                            <div className="code-header">
                                              <span className="code-lang">{match[1]}</span>
                                              <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                  onClick={async () => {
                                                    try {
                                                      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/codex', {
                                                        method: 'POST',
                                                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}` },
                                                        body: JSON.stringify({ title: `Snippet from ${new Date().toLocaleDateString()}`, language: match[1], code: String(children).replace(/\n$/, '') })
                                                      });
                                                      if (res.ok) {
                                                        const data = await res.json();
                                                        if (data.status === 'flagged') {
                                                          showNotification('Saved to Codex (Warning: Flagged as unsafe)');
                                                        } else {
                                                          showNotification('Saved to Codex!');
                                                        }
                                                        // Refresh codex
                                                        const codexRes = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/codex', { headers: { 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`, 'ngrok-skip-browser-warning': 'true' } });
                                                        if (codexRes.ok) setCodexSnippets(await codexRes.json());
                                                      }
                                                    } catch (e) { showNotification('Failed to save to Codex'); }
                                                  }}
                                                  className="copy-code-btn"
                                                >
                                                  <Bookmark size={14} /> Save
                                                </button>
                                                <button
                                                  onClick={() => copyToClipboard(String(children).replace(/\n$/, ''), `${msg.id}-${match[1]}`)}
                                                  className="copy-code-btn"
                                                >
                                                  {copiedId === `${msg.id}-${match[1]}` ? <Check size={14} /> : <Copy size={14} />}
                                                  {copiedId === `${msg.id}-${match[1]}` ? 'Copied!' : 'Copy'}
                                                </button>
                                              </div>
                                            </div>
                                            <SyntaxHighlighter
                                              {...props}
                                              style={prefs.theme === 'light' ? vs : vscDarkPlus}
                                              language={match[1]}
                                              PreTag="div"
                                              className="syntax-highlighter"
                                            >
                                              {String(children).replace(/\n$/, '')}
                                            </SyntaxHighlighter>
                                          </div>
                                        ) : (
                                          <code {...props} className="inline-code">
                                            {children}
                                          </code>
                                        )
                                      }
                                    }}
                                  >
                                    {contentToRender}
                                  </ReactMarkdown>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  )}

                  {!(msg.role === 'assistant' && index === messages.length - 1 && isTyping) && (
                    <div
                      className={`message-toolbar ${msg.role === 'user' ? `toolbar-user ${activeUserToolbarId === msg.id ? 'active-toolbar' : ''}` : 'toolbar-ai'}`}
                      onClick={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                    >
                      {msg.role === 'user' ? (
                        !editingId && (
                          <>
                            <button onClick={() => copyToClipboard(msg.content, msg.id)} className="toolbar-btn" title="Copy message">
                              {copiedId === msg.id ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                            </button>
                            <button onClick={() => { setEditingId(msg.id); setEditInput(msg.content); }} className="toolbar-btn" title="Edit Prompt">
                              <Edit2 size={18} />
                            </button>
                          </>
                        )
                      ) : (
                        <>
                          <button onClick={() => copyToClipboard(msg.content, msg.id)} className="toolbar-btn" title="Copy message">
                            {copiedId === msg.id ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                          </button>
                          <button onClick={() => handleRate(msg.id, 'up')} className={`toolbar-btn ${thumbFillId === msg.id && ratings[msg.id] === 'up' ? 'rated' : ''}`} title="Good response" aria-pressed={thumbFillId === msg.id && ratings[msg.id] === 'up'}>
                            <ThumbsUp size={18} fill={thumbFillId === msg.id && ratings[msg.id] === 'up' ? 'currentColor' : 'none'} />
                          </button>
                          <button onClick={() => handleRate(msg.id, 'down')} className={`toolbar-btn ${thumbFillId === msg.id && ratings[msg.id] === 'down' ? 'rated' : ''}`} title="Bad response" aria-pressed={thumbFillId === msg.id && ratings[msg.id] === 'down'}>
                            <ThumbsDown size={18} fill={thumbFillId === msg.id && ratings[msg.id] === 'down' ? 'currentColor' : 'none'} />
                          </button>
                          <button onClick={() => toggleTextToSpeech(msg.content, msg.id)} className={`toolbar-btn ${speakingId === msg.id ? 'active-tts' : ''}`} title={speakingId === msg.id ? "Stop Read Aloud" : "Read Aloud"}>
                            {speakingId === msg.id ? (
                              <div className="tts-equalizer-icon">
                                <span className="tts-eq-bar bar-1"></span>
                                <span className="tts-eq-bar bar-2"></span>
                                <span className="tts-eq-bar bar-3"></span>
                                <span className="tts-eq-bar bar-4"></span>
                              </div>
                            ) : (
                              <Volume2 size={18} />
                            )}
                          </button>
                          <button onClick={() => setActiveModal('share')} className="toolbar-btn" title="Share message">
                            <Forward size={18} />
                          </button>
                          {index === messages.length - 1 && (
                            <button onClick={regenerateResponse} className="toolbar-btn toolbar-btn-right" title="Regenerate Response">
                              <RefreshCw size={18} />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {msg.role !== 'user' && feedbackToastId === msg.id && (
                    <div className="feedback-toast" id={`feedback-toast-${msg.id}`} role="status">
                      <span>Thank you for your feedback!</span>
                      <button type="button" className="feedback-toast-close" onClick={dismissFeedbackToast} aria-label="Dismiss">
                        <X size={20} />
                      </button>
                    </div>
                  )}

                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="message-row row-ai">

              <div className="message-bubble-wrapper wrapper-ai">
                <div className="message-bubble bubble-ai typing-indicator">
                  {inputMode === 'deep' ? (
                    <span className="thinking-text-animated pulse-glow"><Activity size={14} className="inline-icon" /> {thinkingText}</span>
                  ) : (
                    <>
                      <span className="dot-typing"></span>
                      <span className="dot-typing"></span>
                      <span className="dot-typing"></span>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </main>

        {/* Input Area - hidden while Find in chat is open */}
        {!showFindInChat && (
          <div className={`input-wrapper mode-${inputMode} ${isTemporary ? 'mode-incognito' : ''}`}>
            {/* ChatGPT-Style Centered Scroll to Bottom Down Arrow */}
            {showScrollButton && (
              <button
                type="button"
                ref={scrollBtnRef}
                className="scroll-bottom-btn"
                onClick={() => scrollToBottom("smooth")}
                title="Scroll to bottom"
                aria-label="Scroll to bottom"
              >
                <ArrowDown size={16} strokeWidth={2.2} />
              </button>
            )}

            <form className="input-area" onSubmit={sendMessage}>

              {attachments.length > 0 && (
                <div className="attachment-preview" style={{ padding: '4px 0 10px 0', display: 'flex', gap: '12px', overflowX: 'auto', alignItems: 'center', width: '100%' }}>
                  {attachments.map((att, idx) => (
                    <div key={att.id || idx} style={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
                      {att.type === 'document' ? (
                        <div className="doc-preview-chip" style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 12px',
                          background: 'var(--bg-secondary)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '16px',
                          maxWidth: '250px',
                          height: '96px',
                          opacity: att.uploading ? 0.6 : 1,
                          position: 'relative'
                        }}>
                          <div style={{ padding: '8px', borderRadius: '8px', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            {getDocIcon(att.ext, 22)}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', textAlign: 'left', minWidth: 0 }}>
                            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {att.name}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              {formatFileSize(att.size)}
                            </span>
                          </div>
                          {att.uploading && (
                            <div style={{ marginLeft: '4px', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                              <Loader2 size={14} className="animate-spin" style={{ color: 'var(--text-secondary)' }} />
                            </div>
                          )}
                        </div>
                      ) : (
                        <div style={{
                          width: '96px',
                          height: '96px',
                          borderRadius: '16px',
                          overflow: 'hidden',
                          border: '1.5px solid var(--border-color)',
                          background: 'var(--bg-secondary)',
                          position: 'relative',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.25)'
                        }}>
                          <img
                            src={att.url}
                            alt="Attachment"
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              opacity: att.uploading ? 0.5 : 1,
                              transition: 'opacity 0.2s'
                            }}
                          />
                          {att.uploading && (
                            <div style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: 'rgba(0,0,0,0.4)'
                            }}>
                              <Loader2 size={20} className="animate-spin" style={{ color: '#ffffff' }} />
                            </div>
                          )}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => setAttachments(prev => prev.filter((_, i) => i !== idx))}
                        style={{
                          position: 'absolute',
                          top: '-8px',
                          right: '-8px',
                          background: 'rgba(25, 25, 25, 0.9)',
                          backdropFilter: 'blur(8px)',
                          borderRadius: '50%',
                          width: '26px',
                          height: '26px',
                          padding: 0,
                          cursor: 'pointer',
                          border: '1.5px solid rgba(255, 255, 255, 0.25)',
                          zIndex: 3,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#ffffff',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.4)'
                        }}
                        title="Remove attachment"
                        aria-label="Remove attachment"
                      >
                        <X size={14} strokeWidth={2.5} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="input-bottom-row" style={{ display: 'flex', alignItems: 'flex-end', width: '100%' }}>

                <div ref={plusMenuRef} className="plus-menu-wrapper" style={{ position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => setShowPlusMenu(!showPlusMenu)}
                    className={`attach-btn ${showPlusMenu ? 'active' : ''}`}
                    title={showPlusMenu ? "Close" : "Options"}
                    aria-label={showPlusMenu ? "Close" : "Options"}
                  >
                    {showPlusMenu ? <X size={22} strokeWidth={2.2} /> : <Plus size={24} />}
                  </button>

                  {showPlusMenu && (
                    <div className="plus-menu-dropdown">
                      <button
                        type="button"
                        className="plus-menu-item"
                        onClick={handleNativeCamera}
                      >
                        <Camera size={18} /> Camera
                      </button>
                      <button
                        type="button"
                        className="plus-menu-item"
                        onClick={handleNativePhotoPicker}
                      >
                        <Image size={18} /> Photos & Gallery
                      </button>
                      <button
                        type="button"
                        className="plus-menu-item"
                        onClick={() => {
                          setShowPlusMenu(false);
                          setTimeout(() => {
                            if (fileInputRef.current) {
                              fileInputRef.current.value = "";
                              fileInputRef.current.click();
                            }
                          }, 50);
                        }}
                      >
                        <Paperclip size={18} /> Documents & Files
                      </button>
                      <div className="plus-menu-divider"></div>
                      <button type="button" className={`plus-menu-item ${inputMode === 'image' ? 'active' : ''}`} onClick={() => { setInputMode(prev => prev === 'image' ? 'instant' : 'image'); setShowPlusMenu(false); inputRef.current?.focus(); }}>
                        <Palette size={18} className="text-amber-500" /> Create image
                      </button>
                      <button type="button" className={`plus-menu-item ${inputMode === 'deep' ? 'active' : ''}`} onClick={() => { setInputMode(prev => prev === 'deep' ? 'instant' : 'deep'); setShowPlusMenu(false); }}>
                        <Lightbulb size={18} className="text-purple-500" /> Thinking
                      </button>
                      <button type="button" className={`plus-menu-item ${inputMode === 'deep-search' ? 'active' : ''}`} onClick={() => { setInputMode(prev => prev === 'deep-search' ? 'instant' : 'deep-search'); setShowPlusMenu(false); }}>
                        <Telescope size={18} className="text-blue-500" /> Deep search
                      </button>
                      <button type="button" className={`plus-menu-item ${inputMode === 'research' ? 'active' : ''}`} onClick={() => { setInputMode(prev => prev === 'research' ? 'instant' : 'research'); setShowPlusMenu(false); }}>
                        <Globe size={18} className="text-green-500" /> Web search
                      </button>
                    </div>
                  )}
                  {/* Hidden file inputs OUTSIDE dropdown so they survive unmount */}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    ref={cameraInputRef}
                    style={{ display: 'none' }}
                    onChange={handleFileSelect}
                  />
                  <input
                    type="file"
                    accept="image/*,.pdf,.docx,.doc,.txt,.csv,.tsv,.json,.md,.markdown,.py,.js,.ts,.jsx,.tsx,.html,.htm,.css,.scss,.sql,.xml,.yaml,.yml,.log,.sh,.env,.c,.cpp,.h,.java,.rs,.go"
                    multiple
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    onChange={handleFileSelect}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                  {inputMode === 'image' && (
                    <div className="studio-mode-pill">
                      <Sparkles size={13} /> Davora Studio Mode
                      <button
                        type="button"
                        onClick={() => setInputMode('instant')}
                        style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, marginLeft: '6px', display: 'inline-flex', alignItems: 'center' }}
                        title="Exit Image Mode"
                      >
                        <X size={12} strokeWidth={2.5} />
                      </button>
                    </div>
                  )}
                  <div className={`textarea-container ${isListening ? 'hidden' : ''}`} style={{ position: 'relative' }}>
                    <TextareaAutosize
                      ref={inputRef}
                      minRows={1}
                      maxRows={6}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onFocus={() => setIsComposerFocused(true)}
                      onBlur={() => setIsComposerFocused(false)}
                      placeholder={
                        isTemporary ? "Temporary Chat..." :
                          inputMode === 'image' ? "Describe the image you want Davora Studio to create..." :
                            inputMode === 'deep' ? "(Deep Think)..." :
                              inputMode === 'deep-search' ? "(Deep Web Search)..." :
                                inputMode === 'research' ? "(Web Search)..." :
                                  "Ask anything"
                      }
                      disabled={isTyping}
                      className="auto-resize-textarea"
                    />
                    {autoSuggestion && (
                      <div className="autocomplete-ghost" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', pointerEvents: 'none', padding: 'inherit', overflow: 'hidden' }}>
                        <span style={{ visibility: 'hidden', whiteSpace: 'pre' }}>{input}</span>
                        <span style={{ color: 'var(--text-secondary)', opacity: 0.4, whiteSpace: 'pre' }}>{autoSuggestion.slice(input.length)}</span>
                        <span style={{ marginLeft: '8px', fontSize: '11px', color: 'var(--text-secondary)', opacity: 0.5, background: 'var(--bg-secondary)', padding: '1px 6px', borderRadius: '4px' }}>Tab</span>
                      </div>
                    )}
                  </div>
                </div>

                {isListening && (
                  <div className="voice-visualizer">
                    <div className="voice-bar"></div>
                    <div className="voice-bar"></div>
                    <div className="voice-bar"></div>
                    <div className="voice-bar"></div>
                    <div className="voice-bar"></div>
                    <span className="voice-text">Listening...</span>
                  </div>
                )}

                <div className="input-right-actions">
                  <button
                    type="button"
                    onClick={toggleVoice}
                    className={`mic-btn ${isListening ? 'listening' : ''}`}
                    title="Voice Input (Dictate)"
                  >
                    <Mic size={20} />
                  </button>

                  {isTyping ? (
                    <button type="button" onClick={stopGenerating} className="send-btn stop-btn" title="Stop generating">
                      <Square size={16} fill="currentColor" />
                    </button>
                  ) : (
                    <button type="submit" disabled={!input.trim() && attachments.length === 0} className="send-btn chat-send-btn" title={input.trim() || attachments.length ? "Send message" : "Voice"}>
                      {input.trim() || attachments.length ? <ArrowUp size={18} strokeWidth={2.5} /> : <AudioLines size={18} strokeWidth={2.5} />}
                    </button>
                  )}
                </div>

              </div>
            </form>
            <p className="footer-text">Davora can make mistakes. Consider verifying important information.</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
              <h2 style={{ color: 'var(--error-color)' }}>
                {deleteConfirm.type === 'all' ? 'Delete all chats?' : 'Delete this chat?'}
              </h2>
            </div>
            <div className="modal-body" style={{ padding: '16px 24px', color: 'var(--text-secondary)' }}>
              {deleteConfirm.type === 'all'
                ? "Are you sure you want to permanently delete every single conversation? This action cannot be undone and will wipe your database."
                : "Are you sure you want to delete this conversation? This will permanently remove it from the cloud database."}
            </div>
            <div className="modal-footer" style={{ padding: '16px 24px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button className="outline-btn" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="danger-btn" onClick={executeDelete}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      {profileEditorOpen && (
        <div className="profile-editor-overlay" onClick={() => setProfileEditorOpen(false)}>
          <section
            className="profile-editor-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-editor-title"
            onClick={e => e.stopPropagation()}
            onTouchStart={handleProfileSheetTouchStart}
            onTouchMove={handleProfileSheetTouchMove}
            onTouchEnd={handleProfileSheetTouchEnd}
            onTouchCancel={handleProfileSheetTouchEnd}
          >
            <div className="profile-editor-handle" aria-hidden="true" />
            <h2 id="profile-editor-title" className="sr-only">Edit profile</h2>
            <div className="profile-editor-avatar-wrap">
              {prefs.profilePictureUrl
                ? <img src={prefs.profilePictureUrl} alt="Profile preview" className="profile-editor-avatar" />
                : <div className="profile-editor-avatar profile-editor-initials">{(profileDraftName || userEmail || 'DV').slice(0, 2).toUpperCase()}</div>}
              <label className="profile-editor-camera" aria-label="Change profile photo" title="Change profile photo">
                <Camera size={23} strokeWidth={2.2} />
                <input type="file" accept="image/*" hidden onChange={e => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (!file.type.startsWith('image/')) return;
                  const reader = new FileReader();
                  reader.onload = () => setPrefs(prev => ({ ...prev, profilePictureUrl: String(reader.result || '') }));
                  reader.readAsDataURL(file);
                  e.target.value = '';
                }} />
              </label>
            </div>
            <label className="profile-editor-field"><span>Name</span><input value={profileDraftName} maxLength={80} onChange={e => setProfileDraftName(e.target.value)} autoComplete="name" /></label>
            <label className="profile-editor-field"><span>Username</span><input value={profileDraftUsername} maxLength={30} onChange={e => setProfileDraftUsername(e.target.value.replace(/[^a-zA-Z0-9_.]/g, ''))} autoComplete="username" /></label>
            <p className="profile-editor-note">Your profile helps people recognize you.</p>
            <button className="profile-editor-save" onClick={() => {
              const name = profileDraftName.trim();
              const username = profileDraftUsername.trim();
              if (!name || !username) return;
              setPrefs(prev => ({ ...prev, nickname: name }));
              localStorage.setItem('davora_profile_username', username);
              setProfileEditorOpen(false);
            }}>Save profile</button>
            <button className="profile-editor-cancel" onClick={() => setProfileEditorOpen(false)}>Cancel</button>
          </section>
        </div>
      )}

      {/* Settings Modal Overlay */}
      {showSettings && (
        <div className="modal-overlay" onClick={() => { setShowSettings(false); setMobileSettingsView('menu'); }}>
          <div className={`settings-modal-content mobile-view-${mobileSettingsView}`} onClick={e => e.stopPropagation()}>
            <div className="settings-sidebar">
              <div className="settings-sidebar-header hide-on-desktop">
                <button className="icon-action-btn" aria-label="Close settings" onClick={() => { setShowSettings(false); setMobileSettingsView('menu'); }}><ChevronLeft size={26} /></button>
                <h2>Settings</h2>
                <button className="icon-action-btn" aria-label="Privacy info" onClick={() => window.open('/privacy', '_blank')}><Info size={22} /></button>
              </div>
              <div className="settings-profile-header">
                <div className="settings-profile-edit-wrap">
                  <button className="settings-profile-avatar-trigger" aria-label="Edit profile" onClick={() => {
                    setProfileDraftName(prefs.nickname || (userEmail ? userEmail.split('@')[0] : ''));
                    setProfileDraftUsername(localStorage.getItem('davora_profile_username') || (userEmail ? userEmail.split('@')[0] : ''));
                    setProfileEditorOpen(true);
                  }}>
                    {prefs.profilePictureUrl ? <img src={prefs.profilePictureUrl} alt="" className="settings-profile-avatar" /> : <span className="settings-profile-avatar settings-profile-initials">{(userEmail || 'DV').slice(0, 2).toUpperCase()}</span>}
                    <span className="settings-profile-pencil"><Pencil size={18} strokeWidth={2.2} /></span>
                  </button>
                  <button className="settings-profile-button" onClick={() => { setSettingsTab('General'); setMobileSettingsView('pane'); }} aria-label="Open General settings">
                    <span className="settings-profile-name">{prefs.nickname || (userEmail ? userEmail.split('@')[0] : 'Your profile')}</span>
                    {userEmail && <span className="settings-profile-email">{userEmail}</span>}
                  </button>
                </div>
              </div>
              <div className="settings-nav">
                <div className="settings-nav-group settings-nav-account-group">
                  <button className="settings-nav-btn settings-order-account settings-account-btn" onClick={() => { setSettingsTab('Account'); setMobileSettingsView('pane'); }}>
                    <span className="settings-account-avatar">{prefs.profilePictureUrl ? <img src={prefs.profilePictureUrl} alt="" /> : <span className="settings-account-initials">{(userEmail || 'DV').slice(0, 2).toUpperCase()}</span>}</span>
                    Account
                    <span className="settings-nav-value">{prefs.nickname || (userEmail ? userEmail.split('@')[0] : '')}</span>
                    <ChevronRight size={16} className="settings-nav-chevron" />
                  </button>
                  {subscriptionPlan === 'Davora Free' && (
                    <button className="settings-nav-btn settings-upgrade-row" onClick={() => { setSettingsTab('Billing'); setMobileSettingsView('pane'); }}>
                      <Sparkles size={24} strokeWidth={2.2} />
                      Upgrade to Davora Premium
                      <ChevronRight size={16} className="settings-nav-chevron" />
                    </button>
                  )}
                  <button className={`settings-nav-btn settings-order-billing${subscriptionPlan === 'Davora Free' ? ' settings-billing-mobile-hidden' : ''}`} onClick={() => { setSettingsTab('Billing'); setMobileSettingsView('pane'); }}><CreditCard size={24} strokeWidth={2.2} /> Billing<ChevronRight size={16} className="settings-nav-chevron" /></button>
                  <button className="settings-nav-btn settings-order-trusted" onClick={() => { setSettingsTab('Trusted contact'); setMobileSettingsView('pane'); }}><UserPlus size={24} strokeWidth={2.2} /> Trusted contact<ChevronRight size={16} className="settings-nav-chevron" /></button>
                  <button className="settings-nav-btn settings-order-parental" onClick={() => { setSettingsTab('Parental controls'); setMobileSettingsView('pane'); }}><Users size={24} strokeWidth={2.2} /> Parental controls<ChevronRight size={16} className="settings-nav-chevron" /></button>
                </div>
                <div className="settings-nav-group settings-customize-group">
                  <button className="settings-nav-btn settings-order-personalization settings-customize-btn" onClick={() => { setSettingsTab('Personalization'); setMobileSettingsView('pane'); }}>
                    <Smile size={24} strokeWidth={2.2} />
                    <span className="settings-nav-label">Personalization</span>
                    <span className="settings-customize-text">Customize Davora<span className="settings-customize-sub">Personality, memory and more</span></span>
                    <ChevronRight size={16} className="settings-nav-chevron" />
                  </button>
                </div>
                <div className="settings-nav-group">
                  <button className="settings-nav-btn settings-order-general" onClick={() => { setSettingsTab('General'); setMobileSettingsView('pane'); }}><Settings size={24} strokeWidth={2.2} /> General<ChevronRight size={16} className="settings-nav-chevron" /></button>
                  <button className="settings-nav-btn settings-order-voice" onClick={() => { setSettingsTab('Voice'); setMobileSettingsView('pane'); }}><Mic size={24} strokeWidth={2.2} /> Voice<ChevronRight size={16} className="settings-nav-chevron" /></button>
                  <button className="settings-nav-btn settings-order-notifications" onClick={() => { setSettingsTab('Notifications'); setMobileSettingsView('pane'); }}><Bell size={24} strokeWidth={2.2} /> Notifications<ChevronRight size={16} className="settings-nav-chevron" /></button>
                  <button className="settings-nav-btn settings-order-safety" onClick={() => { setSettingsTab('Safety'); setMobileSettingsView('pane'); }}><Shield size={24} strokeWidth={2.2} /> Safety<ChevronRight size={16} className="settings-nav-chevron" /></button>
                  <button className="settings-nav-btn settings-order-security" onClick={() => { setSettingsTab('Security'); setMobileSettingsView('pane'); }}><Settings size={24} strokeWidth={2.2} /> Security and login<ChevronRight size={16} className="settings-nav-chevron" /></button>
                </div>
                <div className="settings-nav-group settings-appearance-group">
                  <button className="settings-nav-btn settings-appearance-trigger" onClick={() => { setSettingsAppearanceOpen(v => !v); setSettingsAccentOpen(false); }} aria-expanded={settingsAppearanceOpen}><Sun size={24} strokeWidth={2.2} /> Appearance <span className="settings-nav-value">{prefs.theme === 'light' ? 'Light' : prefs.theme === 'amoled' ? 'OLED' : 'Dark'}</span><ChevronDown size={18} className="dropdown-chevron" /></button>
                  {settingsAppearanceOpen && <div className="settings-inline-options">{[{label:'Light',value:'light'},{label:'Dark',value:'dark'},{label:'OLED',value:'amoled'}].map(option => <button key={option.value} className={prefs.theme === option.value ? 'selected' : ''} onClick={() => setPrefs(prev => ({...prev, theme: option.value}))}>{option.label}</button>)}</div>}
                  <button className="settings-nav-btn settings-accent-trigger" onClick={() => { setSettingsAccentOpen(v => !v); setSettingsAppearanceOpen(false); }} aria-expanded={settingsAccentOpen}><Palette size={24} strokeWidth={2.2} /> Accent color <span className="settings-nav-value"><span className="accent-value-dot" style={{ background: {default:'#ffffff', blue:'#3b82f6', green:'#22c55e', purple:'#a855f7', orange:'#f97316', pink:'#ec4899'}[prefs.accentColor || 'default'] }} />{(prefs.accentColor || 'default').replace(/^./, c => c.toUpperCase())}</span><ChevronDown size={18} className="dropdown-chevron" /></button>
                  {settingsAccentOpen && <div className="settings-accent-options">{[{label:'Default',value:'default',color:'currentColor'},{label:'Blue',value:'blue',color:'#3b82f6'},{label:'Green',value:'green',color:'#22c55e'},{label:'Purple',value:'purple',color:'#a855f7'},{label:'Orange',value:'orange',color:'#f97316'},{label:'Pink',value:'pink',color:'#ec4899'}].map(option => <button key={option.value} aria-label={option.label} title={option.label} className={(prefs.accentColor || 'default') === option.value ? 'selected' : ''} onClick={() => setPrefs(prev => ({...prev, accentColor: option.value}))}><span style={{background:option.color}} />{option.label}</button>)}</div>}
                </div>
                <div className="settings-nav-group">
                  <button className="settings-nav-btn settings-order-tasks" onClick={() => { setSettingsTab('Tasks'); setMobileSettingsView('pane'); }}><Activity size={24} strokeWidth={2.2} /> Scheduled Tasks<ChevronRight size={16} className="settings-nav-chevron" /></button>
                  <button className="settings-nav-btn settings-order-storage" onClick={() => { setSettingsTab('Storage'); setMobileSettingsView('pane'); }}><HardDrive size={24} strokeWidth={2.2} /> Storage<ChevronRight size={16} className="settings-nav-chevron" /></button>
                  <button className="settings-nav-btn settings-order-reports" onClick={() => { setSettingsTab('Reports'); setMobileSettingsView('pane'); }}><Shield size={24} strokeWidth={2.2} /> Bug Reports<ChevronRight size={16} className="settings-nav-chevron" /></button>
                  <button className="settings-nav-btn settings-order-developer" onClick={() => { setSettingsTab('Developer'); setMobileSettingsView('pane'); }}><Key size={24} strokeWidth={2.2} /> Developer keys<ChevronRight size={16} className="settings-nav-chevron" /></button>
                </div>
              </div>
              <div className="settings-search-pill">
                <Search size={20} aria-hidden="true" />
                <input aria-label="Search settings" placeholder="Search settings" value={settingsSearchQuery} onChange={e => setSettingsSearchQuery(e.target.value)} />
                {settingsSearchQuery && <button className="settings-search-clear" aria-label="Clear search" onClick={() => setSettingsSearchQuery('')}><X size={18} /></button>}
              </div>
            </div>

            <div className="settings-body">
              <div className="settings-header-desktop hide-on-mobile">
                <h2>{settingsTab}</h2>
                <button className="icon-action-btn" onClick={() => { setShowSettings(false); setMobileSettingsView('menu'); }}><X size={20} /></button>
              </div>
              <div className="settings-header-mobile hide-on-desktop" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button className="icon-action-btn" onClick={() => setMobileSettingsView('menu')}><ChevronLeft size={24} /></button>
                <h2 style={{ flex: 1 }}>{settingsTab}</h2>
              </div>

              {settingsTab === 'Personalization' && (
                <div className="settings-pane personalization-pane">
                  <section className="personalization-card">
                    <h3 className="personalization-card-title">Personalization</h3>
                    <div className="personalization-select-list">
                      {[
                        { key: 'baseStyle', label: 'Base style and tone', value: prefs.baseStyle, options: [
                          ['Default', 'Preset style and tone'], ['Professional', 'Polished and precise'], ['Friendly', 'Warm and chatty'], ['Candid', 'Direct and encouraging'], ['Quirky', 'Playful and imaginative'], ['Efficient', 'Concise and plain'], ['Cynical', 'Critical and sarcastic']
                        ]},
                        { key: 'characteristicsWarm', label: 'Warmth', value: prefs.characteristicsWarm, options: [
                          ['More', 'Friendlier and more personable'], ['Default', 'Balanced warmth'], ['Less', 'More professional and factual']
                        ]},
                        { key: 'characteristicsEnthusiastic', label: 'Enthusiasm', value: prefs.characteristicsEnthusiastic, options: [
                          ['More', 'More energy and excitement'], ['Default', 'Balanced energy'], ['Less', 'Calmer and more neutral']
                        ]},
                        { key: 'characteristicsHeaders', label: 'Headers and lists', value: prefs.characteristicsHeaders, options: [
                          ['More', 'Use clear formatting and lists'], ['Default', 'Balanced formatting'], ['Less', 'More paragraphs instead of lists']
                        ]},
                        { key: 'characteristicsEmoji', label: 'Emoji', value: prefs.characteristicsEmoji, options: [
                          ['More', 'Use more emoji'], ['Default', 'Balanced emoji use'], ['Less', "Don't use as many emoji"]
                        ]}
                      ].map(item => (
                        <div className="personalization-select-wrap" key={item.key}>
                          <button type="button" className="personalization-select-row"
                            aria-expanded={personalizationOpenMenu === item.key}
                            onClick={() => setPersonalizationOpenMenu(personalizationOpenMenu === item.key ? null : item.key)}>
                            <span>{item.label}</span>
                            <span className="personalization-select-value">{item.value}<ChevronDown size={18} className={personalizationOpenMenu === item.key ? 'personalization-chevron open' : 'personalization-chevron'} /></span>
                          </button>
                          {personalizationOpenMenu === item.key && (
                            <div className="personalization-options" role="listbox" aria-label={item.label}>
                              {item.options.map(([value, description]) => (
                                <button type="button" role="option" aria-selected={item.value === value}
                                  className={item.value === value ? 'personalization-option selected' : 'personalization-option'}
                                  key={value} onClick={() => {
                                    setPrefs(prev => ({ ...prev, [item.key]: value }));
                                    setPersonalizationOpenMenu(null);
                                  }}>
                                  <span className="personalization-option-copy"><strong>{value}</strong><small>{description}</small></span>
                                  {item.value === value && <Check size={22} aria-hidden="true" />}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>

                  <div className="settings-row border-top personalization-fast-answers">
                    <div className="settings-info">
                      <label>Fast answers</label>
                      <p>Davora can sometimes use its general knowledge to give fast, in-depth answers.</p>
                    </div>
                    <div className="toggle-switch">
                      <input type="checkbox" id="fast-answers-toggle" checked={prefs.fastAnswers} onChange={e => setPrefs({ ...prefs, fastAnswers: e.target.checked })} />
                      <label htmlFor="fast-answers-toggle"></label>
                    </div>
                  </div>

                  <div className="settings-section personalization-custom-instructions">
                    <label>Custom instructions</label>
                    <textarea className="custom-instructions-input premium" rows={4}
                      value={prefs.customInstructions}
                      onChange={(e) => setPrefs({ ...prefs, customInstructions: e.target.value })}
                      placeholder="Tell Davora how you want it to respond" />
                  </div>

                  <div className="settings-section border-top" style={{ paddingTop: '24px' }}>
                    <h3>About you</h3>

                    <div className="settings-input-group">
                      <label>Nickname</label>
                      <input
                        className="premium-input-field"
                        type="text"
                        value={prefs.nickname}
                        onChange={(e) => setPrefs({ ...prefs, nickname: e.target.value })}
                        placeholder="What should Davora call you?"
                      />
                    </div>

                    <div className="settings-input-group">
                      <label>Occupation</label>
                      <input
                        className="premium-input-field"
                        type="text"
                        value={prefs.occupation}
                        onChange={(e) => setPrefs({ ...prefs, occupation: e.target.value })}
                        placeholder=""
                      />
                    </div>

                    <div className="settings-input-group">
                      <label>More about you</label>
                      <input
                        className="premium-input-field"
                        type="text"
                        value={prefs.aboutYou}
                        onChange={(e) => setPrefs({ ...prefs, aboutYou: e.target.value })}
                        placeholder="Interests, values, or preferences to keep in mind"
                      />
                    </div>
                  </div>

                  <div className="settings-section border-top" style={{ paddingTop: '24px' }}>
                    <div className="settings-row" style={{ alignItems: 'center' }}>
                      <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>Memory <span className="help-icon" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '16px', height: '16px', borderRadius: '50%', border: '1px solid var(--text-secondary)', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>?</span></h3>
                      <button className="manage-btn" onClick={() => { setShowSettings(false); setActiveModal('memory'); }} style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '6px 12px', borderRadius: '16px', fontSize: '0.8rem', fontWeight: '500', cursor: 'pointer' }}>Manage</button>
                    </div>

                    <div className="settings-row border-top" style={{ paddingTop: '16px', marginTop: '16px' }}>
                      <div className="settings-info">
                        <label>Reference saved memories</label>
                        <p>Let Davora save and use memories when responding.</p>
                      </div>
                      <div className="toggle-switch">
                        <input type="checkbox" id="ref-mem-toggle" checked={prefs.referenceMemories} onChange={e => setPrefs({ ...prefs, referenceMemories: e.target.checked })} />
                        <label htmlFor="ref-mem-toggle"></label>
                      </div>
                    </div>

                    <div className="settings-row border-top" style={{ paddingTop: '16px' }}>
                      <div className="settings-info">
                        <label>Reference chat history</label>
                        <p>Let Davora reference recent conversations when responding.</p>
                      </div>
                      <div className="toggle-switch">
                        <input type="checkbox" id="ref-hist-toggle" checked={prefs.referenceHistory} onChange={e => setPrefs({ ...prefs, referenceHistory: e.target.checked })} />
                        <label htmlFor="ref-hist-toggle"></label>
                      </div>
                    </div>

                    <p className="setting-hint" style={{ marginTop: '12px' }}>
                      Davora may use Memory to personalize queries to search providers, such as Bing. <a href="#" style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}>Learn more</a>
                    </p>
                  </div>

                  <div className="settings-row border-top" style={{ paddingTop: '24px', flexDirection: 'column', gap: '16px' }}>
                    <button className="settings-nav-btn" onClick={() => setShowAdvancedSettings(!showAdvancedSettings)} style={{ padding: 0, width: '100%', justifyContent: 'space-between', color: 'var(--text-primary)' }}>
                      Advanced <ChevronDown size={16} className="dropdown-chevron" style={{ transform: showAdvancedSettings ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                    </button>
                    {showAdvancedSettings && (
                      <div className="settings-row" style={{ width: '100%' }}>
                        <div className="settings-info">
                          <label>Strict Markdown Compliance</label>
                          <p>Force Davora to adhere strictly to raw markdown spacing and block rendering.</p>
                        </div>
                        <div className="toggle-switch">
                          <input type="checkbox" id="strict-md-toggle" checked={prefs.strictMarkdown} onChange={e => setPrefs({ ...prefs, strictMarkdown: e.target.checked })} />
                          <label htmlFor="strict-md-toggle"></label>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {settingsTab === 'General' && (
                <div className="settings-pane">
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Theme</label>
                      <p>Customize the UI color mode.</p>
                    </div>
                    <div className="toggle-btns compact">
                      <button onClick={() => setPrefs({ ...prefs, theme: 'light' })} className={prefs.theme === 'light' ? 'active' : ''} style={{ padding: '6px 12px' }}><Sun size={14} /> Light</button>
                      <button onClick={() => setPrefs({ ...prefs, theme: 'dark' })} className={prefs.theme === 'dark' ? 'active' : ''} style={{ padding: '6px 12px' }}><Moon size={14} /> Dark</button>
                      <button onClick={() => setPrefs({ ...prefs, theme: 'amoled' })} className={prefs.theme === 'amoled' ? 'active' : ''} style={{ padding: '6px 12px' }}><Zap size={14} /> OLED</button>
                    </div>
                  </div>
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Font Size</label>
                      <p>Adjust text size for better readability.</p>
                    </div>
                    <div className="toggle-btns compact" style={{ flexWrap: 'wrap', gap: '4px' }}>
                      <button onClick={() => setPrefs({ ...prefs, fontSize: 'small' })} className={prefs.fontSize === 'small' ? 'active' : ''} style={{ fontSize: '0.8rem', padding: '6px 12px' }}>Small</button>
                      <button onClick={() => setPrefs({ ...prefs, fontSize: 'medium' })} className={prefs.fontSize === 'medium' ? 'active' : ''} style={{ fontSize: '0.8rem', padding: '6px 12px' }}>Medium</button>
                      <button onClick={() => setPrefs({ ...prefs, fontSize: 'large' })} className={prefs.fontSize === 'large' ? 'active' : ''} style={{ fontSize: '0.8rem', padding: '6px 12px' }}>Large</button>
                      <button onClick={() => setPrefs({ ...prefs, fontSize: 'extra-large' })} className={prefs.fontSize === 'extra-large' ? 'active' : ''} style={{ fontSize: '0.8rem', padding: '6px 12px' }}>Extra Large</button>
                    </div>
                  </div>
                  <div className="settings-row border-top">
                    <button onClick={clearAllChats} className="danger-btn">Delete all chats</button>
                  </div>
                </div>
              )}

              {settingsTab === 'Account' && (
                <div className="settings-pane">
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Profile Picture</label>
                      <p>Upload a custom profile picture to personalize your account.</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '12px' }}>
                        <div className="user-avatar-small" style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--user-avatar-bg, #f87171)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.2rem', fontWeight: '600', border: '1px solid var(--border-color)' }}>
                          {prefs.profilePictureUrl ? (
                            <img src={prefs.profilePictureUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            userEmail ? userEmail.substring(0, 2).toUpperCase() : 'U'
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            className="primary-action-btn"
                            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                            onClick={() => document.getElementById('profile-pic-file-input').click()}
                          >
                            Upload Photo
                          </button>
                          {prefs.profilePictureUrl && (
                            <button
                              className="settings-nav-btn"
                              style={{ padding: '8px 16px', fontSize: '0.85rem', color: '#ef4444' }}
                              onClick={() => {
                                setPrefs(prev => ({ ...prev, profilePictureUrl: "" }));
                              }}
                            >
                              Remove
                            </button>
                          )}
                          <input
                            id="profile-pic-file-input"
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;

                              const reader = new FileReader();
                              reader.onload = async (event) => {
                                const base64 = event.target.result;
                                setPrefs(prev => ({ ...prev, profilePictureUrl: base64 }));

                                try {
                                  const token = localStorage.getItem('davora_token') || '';
                                  const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/images/presigned-url', {
                                    method: 'POST',
                                    headers: {
                                      'Content-Type': 'application/json',
                                      'Authorization': token ? 'Bearer ' + token : ''
                                    },
                                    body: JSON.stringify({
                                      filename: file.name,
                                      content_type: file.type
                                    })
                                  });
                                  if (res.ok) {
                                    const data = await res.json();
                                    const { upload_url, public_url } = data;
                                    const uploadRes = await fetch(upload_url, {
                                      method: 'PUT',
                                      headers: { 'Content-Type': file.type },
                                      body: file
                                    });
                                    if (uploadRes.ok) {
                                      setPrefs(prev => ({ ...prev, profilePictureUrl: public_url }));
                                    }
                                  }
                                } catch (err) {
                                  console.warn("R2 upload fallback to base64:", err);
                                }
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="settings-row border-top">
                    <div className="settings-info">
                      <label>Email address</label>
                      <p>{userEmail}</p>
                    </div>
                  </div>
                  <div className="settings-row border-top">
                    <div className="settings-info">
                      <label>Plan</label>
                      <p>{subscriptionPlan}</p>
                    </div>
                    <button className="settings-nav-btn" style={{ padding: '8px 16px', background: 'var(--text-primary)', color: 'var(--bg-primary)', borderRadius: '24px' }} onClick={() => setSettingsTab('Billing')}>
                      {(!subscriptionPlan || subscriptionPlan.includes("Free")) ? "Upgrade" : "Manage Plan"}
                    </button>
                  </div>
                  <div className="settings-row border-top" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '16px' }}>
                    <div className="settings-info" style={{ width: '100%' }}>
                      <label>Change Password</label>
                      <p>Update your password to keep your account secure.</p>
                    </div>
                    <form onSubmit={handleChangePassword} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px', background: 'var(--surface-bg)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <input
                        type="password"
                        placeholder="Current password"
                        required
                        value={changeOldPassword}
                        onChange={e => setChangeOldPassword(e.target.value)}
                        style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', padding: '10px 12px', borderRadius: '6px', fontSize: '0.9rem' }}
                      />
                      <input
                        type="password"
                        placeholder="New password (min 6 chars)"
                        required
                        value={changeNewPassword}
                        onChange={e => setChangeNewPassword(e.target.value)}
                        style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', padding: '10px 12px', borderRadius: '6px', fontSize: '0.9rem' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                        <span style={{ fontSize: '0.85rem', color: changePasswordStatus === 'error' ? '#ef4444' : changePasswordStatus === 'success' ? '#10b981' : 'transparent' }}>
                          {changePasswordMessage || 'Placeholder'}
                        </span>
                        <button type="submit" disabled={changePasswordStatus === 'loading'} style={{ padding: '8px 16px', background: 'var(--text-primary)', color: 'var(--bg-primary)', borderRadius: '24px', border: 'none', cursor: 'pointer', fontWeight: '600', opacity: changePasswordStatus === 'loading' ? 0.7 : 1 }}>
                          {changePasswordStatus === 'loading' ? 'Updating...' : 'Update Password'}
                        </button>
                      </div>
                    </form>
                  </div>
                  <div className="settings-row border-top" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '16px' }}>
                    <div className="settings-info" style={{ width: '100%' }}>
                      <label style={{ color: '#ef4444' }}>Danger Zone</label>
                      <p>Permanently delete your account and all associated data.</p>
                    </div>
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px', background: 'rgba(239, 68, 68, 0.05)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                      <input
                        type="password"
                        placeholder="Enter password to confirm deletion"
                        value={deleteAccountPassword}
                        onChange={e => setDeleteAccountPassword(e.target.value)}
                        style={{ background: 'var(--bg-primary)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--text-primary)', padding: '10px 12px', borderRadius: '6px', fontSize: '0.9rem' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                        <span style={{ fontSize: '0.85rem', color: '#ef4444' }}>{deleteMessage}</span>
                        <button
                          onClick={handleDeleteAccount}
                          disabled={isDeleting || !deleteAccountPassword}
                          className="danger-btn"
                          style={{ opacity: (isDeleting || !deleteAccountPassword) ? 0.5 : 1 }}
                        >
                          {isDeleting ? 'Deleting...' : 'Delete Account'}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="settings-row border-top" style={{ paddingTop: '24px' }}>
                    <button onClick={() => { document.cookie = "davora_auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.davora.xyz;"; const baseDomain = window.location.host.replace(/^(chat\.|login\.|signup\.|www\.)/, ''); window.location.href = `${window.location.protocol}//login.${baseDomain}`; }} className="danger-btn" style={{ background: '#2C2C2E', color: '#ef4444', border: 'none', width: '100%', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><LogOut size={16} /> Log out</button>
                  </div>
                </div>
              )}

              {settingsTab === 'Data controls' && (
                <div className="settings-pane">
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Delete account</label>
                      <p>Permanently delete your account and data.</p>
                    </div>
                    <button className="danger-btn" onClick={() => setSettingsTab('Account')}>Go to Account</button>
                  </div>
                </div>
              )}

              {settingsTab === 'Notifications' && (
                <div className="settings-pane">
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Push Notifications</label>
                      <p>Receive desktop alerts when tasks complete.</p>
                    </div>
                    <div className="toggle-switch">
                      <input type="checkbox" id="push-notif-toggle" checked={prefs.pushNotifications} onChange={e => setPrefs({ ...prefs, pushNotifications: e.target.checked })} />
                      <label htmlFor="push-notif-toggle"></label>
                    </div>
                  </div>
                  <div className="settings-row border-top">
                    <div className="settings-info">
                      <label>Product Updates</label>
                      <p>Receive emails about new features and models.</p>
                    </div>
                    <div className="toggle-switch">
                      <input type="checkbox" id="email-notif-toggle" checked={prefs.emailNotifications} onChange={e => setPrefs({ ...prefs, emailNotifications: e.target.checked })} />
                      <label htmlFor="email-notif-toggle"></label>
                    </div>
                  </div>
                  <div className="settings-row border-top">
                    <div className="settings-info">
                      <label>Test Push Notifications</label>
                      <p>Trigger a test notification to verify delivery.</p>
                    </div>
                    <button
                      className="outline-btn"
                      onClick={async () => {
                        try {
                          const token = localStorage.getItem('davora_token');
                          const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/notifications/test', {
                            method: 'POST',
                            headers: {
                              'Authorization': `Bearer ${token}`,
                              'ngrok-skip-browser-warning': 'true'
                            }
                          });
                          const data = await res.json();
                          if (data.status === "success" || data.status === "info") {
                            showNotification(data.message || "Test notification sent successfully!");
                          } else {
                            showNotification(data.message || "Failed to send test notification.");
                          }
                        } catch (e) {
                          showNotification("Failed to send test notification.");
                        }
                      }}
                    >
                      Send Test
                    </button>
                  </div>
                </div>
              )}

              {settingsTab === 'Apps' && (
                <div className="settings-pane">
                  <div className="settings-row">
                    <p style={{ color: 'var(--text-secondary)' }}>No apps connected.</p>
                  </div>
                </div>
              )}

              {settingsTab === 'Voice' && (
                <div className="settings-pane">
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Voice Profile</label>
                      <p>Select Davora's spoken voice.</p>
                    </div>
                    <div className="toggle-btns compact" style={{ flexWrap: 'wrap', maxWidth: '250px' }}>
                      {['Alloy', 'Echo', 'Nova', 'Onyx'].map(voice => (
                        <button key={voice} onClick={() => setPrefs({ ...prefs, voiceProfile: voice })} className={prefs.voiceProfile === voice ? 'active' : ''} style={{ flex: '1 1 40%', padding: '8px' }}>{voice}</button>
                      ))}
                    </div>
                  </div>
                  <div className="settings-row border-top">
                    <div className="settings-info">
                      <label>Auto-Read Aloud</label>
                      <p>Automatically read Davora's responses via speech synthesis.</p>
                    </div>
                    <div className="toggle-switch">
                      <input type="checkbox" id="auto-read-toggle" checked={prefs.autoReadAloud} onChange={e => setPrefs({ ...prefs, autoReadAloud: e.target.checked })} />
                      <label htmlFor="auto-read-toggle"></label>
                    </div>
                  </div>
                </div>
              )}

              {settingsTab === 'Billing' && (
                <div className="settings-pane">
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Current Plan</label>
                      <p style={{ fontWeight: '600', fontSize: '1.1rem', color: '#10b981' }}>{subscriptionPlan}</p>
                    </div>
                  </div>
                  <div className="settings-row border-top" style={{ flexDirection: 'column', gap: '16px', alignItems: 'flex-start', width: '100%' }}>
                    <div className="settings-info" style={{ width: '100%' }}>
                      <label>Upgrade your Plan</label>
                      <p>Unlock advanced capabilities and higher limits.</p>
                    </div>

                    <div className="pricing-grid-container" style={{ marginTop: '8px' }}>

                      {/* Free Plan */}
                      <div className="pricing-card-clean">
                        <div className="pricing-card-top">
                          <div className="pricing-tier-title-row">
                            <h3 className="pricing-tier-name">Free</h3>
                          </div>
                          <p className="pricing-tier-desc">Explore core capabilities.</p>
                          <div className="pricing-price-box">
                            <span className="pricing-price-amount">$0</span>
                            <span className="pricing-price-period">USD / mo</span>
                          </div>
                          <button className="pricing-action-btn active-plan" disabled>
                            {!subscriptionPlan || subscriptionPlan.includes("Free") ? "Your current plan" : "Included"}
                          </button>
                          <p className="pricing-feature-header">Included features</p>
                          <ul className="pricing-feature-list">
                            {freeFeatures.map((feat, idx) => (
                              <li key={idx} className="pricing-feature-item">
                                <Check size={14} className="pricing-feature-check" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Basic Plan */}
                      <div className="pricing-card-clean">
                        <div className="pricing-card-top">
                          <div className="pricing-tier-title-row">
                            <h3 className="pricing-tier-name">Basic</h3>
                          </div>
                          <p className="pricing-tier-desc">More limits & faster responses.</p>
                          <div className="pricing-price-box">
                            <span className="pricing-price-amount">${basicPrice}</span>
                            <span className="pricing-price-period">USD / mo</span>
                          </div>
                          <button
                            className={`pricing-action-btn ${subscriptionPlan?.includes("Basic") ? "active-plan" : "upgrade-secondary"}`}
                            onClick={() => { if (!subscriptionPlan?.includes("Basic")) handleUpgrade("basic"); }}
                            disabled={subscriptionPlan?.includes("Basic")}
                          >
                            {subscriptionPlan?.includes("Basic") ? "Your current plan" : "Upgrade to Basic"}
                          </button>
                          <p className="pricing-feature-header">Everything in Free, plus</p>
                          <ul className="pricing-feature-list">
                            <li className="pricing-feature-item">
                              <Check size={14} className="pricing-feature-check" />
                              <span>100 messages / day</span>
                            </li>
                            <li className="pricing-feature-item">
                              <Check size={14} className="pricing-feature-check" />
                              <span>10 photo uploads / day</span>
                            </li>
                            <li className="pricing-feature-item">
                              <Check size={14} className="pricing-feature-check" />
                              <span>Priority model queue</span>
                            </li>
                          </ul>
                        </div>
                      </div>

                      {/* Pro Plan */}
                      <div className="pricing-card-clean featured">
                        <div className="pricing-card-top">
                          <div className="pricing-tier-title-row">
                            <h3 className="pricing-tier-name">Pro</h3>
                            <span className="pricing-badge-subtle">Popular</span>
                          </div>
                          <p className="pricing-tier-desc">Maximum power & reasoning.</p>
                          <div className="pricing-price-box">
                            <span className="pricing-price-amount">${proPrice}</span>
                            <span className="pricing-price-period">USD / mo</span>
                          </div>
                          <button
                            className={`pricing-action-btn ${subscriptionPlan?.includes("Pro") ? "active-plan" : "upgrade-primary"}`}
                            onClick={() => { if (!subscriptionPlan?.includes("Pro")) handleUpgrade("pro"); }}
                            disabled={subscriptionPlan?.includes("Pro")}
                          >
                            {subscriptionPlan?.includes("Pro") ? "Your current plan" : "Upgrade to Pro"}
                          </button>
                          <p className="pricing-feature-header">Everything in Basic, plus</p>
                          <ul className="pricing-feature-list">
                            <li className="pricing-feature-item">
                              <Check size={14} className="pricing-feature-check" />
                              <span>Unlimited chat messages</span>
                            </li>
                            <li className="pricing-feature-item">
                              <Check size={14} className="pricing-feature-check" />
                              <span>Unlimited photo generation</span>
                            </li>
                            <li className="pricing-feature-item">
                              <Check size={14} className="pricing-feature-check" />
                              <span>Priority reasoning access</span>
                            </li>
                            <li className="pricing-feature-item">
                              <Check size={14} className="pricing-feature-check" />
                              <span>Canvas workspace tools</span>
                            </li>
                          </ul>
                        </div>
                      </div>

                      {/* Premium Plan */}
                      <div className="pricing-card-clean">
                        <div className="pricing-card-top">
                          <div className="pricing-tier-title-row">
                            <h3 className="pricing-tier-name">Premium</h3>
                          </div>
                          <p className="pricing-tier-desc">Complete access to all elite features.</p>
                          <div className="pricing-price-box">
                            <span className="pricing-price-amount">${premiumPrice}</span>
                            <span className="pricing-price-period">USD / mo</span>
                          </div>
                          <button
                            className={`pricing-action-btn ${subscriptionPlan?.includes("Premium") ? "active-plan" : "upgrade-secondary"}`}
                            onClick={() => { if (!subscriptionPlan?.includes("Premium")) handleUpgrade("premium"); }}
                            disabled={subscriptionPlan?.includes("Premium")}
                          >
                            {subscriptionPlan?.includes("Premium") ? "Your current plan" : "Upgrade to Premium"}
                          </button>
                          <p className="pricing-feature-header">Everything in Pro, plus</p>
                          <ul className="pricing-feature-list">
                            <li className="pricing-feature-item">
                              <Check size={14} className="pricing-feature-check" />
                              <span>Everything unlocked</span>
                            </li>
                            <li className="pricing-feature-item">
                              <Check size={14} className="pricing-feature-check" />
                              <span>Max priority compute speeds</span>
                            </li>
                            <li className="pricing-feature-item">
                              <Check size={14} className="pricing-feature-check" />
                              <span>Early access to new models</span>
                            </li>
                            <li className="pricing-feature-item">
                              <Check size={14} className="pricing-feature-check" />
                              <span>24/7 dedicated support</span>
                            </li>
                          </ul>
                        </div>
                      </div>

                    </div>
                  </div>
                  <div className="settings-row border-top">
                    <div className="settings-info">
                      <label>Payment method</label>
                      <p>No payment method on file.</p>
                    </div>
                  </div>
                </div>
              )}

              {settingsTab === 'Developer' && (
                <div className="settings-pane">
                  <div className="settings-row" style={{ flexDirection: 'column', gap: '16px', alignItems: 'flex-start', width: '100%' }}>
                    <div className="settings-info" style={{ width: '100%' }}>
                      <label>Developer API Keys</label>
                      <p>Generate server-side API keys to securely authenticate external systems or mobile apps using the Davora platform.</p>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', width: '100%', maxWidth: '500px' }}>
                      <input
                        type="text"
                        placeholder="Key name (e.g. My Mobile App)"
                        value={newKeyName}
                        onChange={e => setNewKeyName(e.target.value)}
                        style={{ flex: 1, background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', padding: '10px 12px', borderRadius: '6px', fontSize: '0.9rem' }}
                      />
                      <button
                        onClick={handleGenerateApiKey}
                        style={{ padding: '10px 16px', background: 'var(--text-primary)', color: 'var(--bg-primary)', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: '600' }}
                      >
                        Generate
                      </button>
                    </div>

                    {generatedKey && (
                      <div style={{ width: '100%', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '16px', borderRadius: '8px', marginTop: '12px' }}>
                        <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: '600', display: 'block', marginBottom: '8px' }}>KEY GENERATED SUCCESSFULLY</span>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>Please copy this API key now. For security reasons, it will not be shown again.</p>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', background: 'var(--bg-primary)', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                          <code style={{ flex: 1, color: 'var(--text-primary)', fontSize: '0.9rem', wordBreak: 'break-all' }}>{generatedKey}</code>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(generatedKey);
                              setKeyCopied(true);
                              showNotification("API Key copied to clipboard!");
                              setTimeout(() => setKeyCopied(false), 2000);
                            }}
                            style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}
                          >
                            {keyCopied ? <Check size={18} style={{ color: '#10b981' }} /> : <Copy size={18} />}
                          </button>
                        </div>
                      </div>
                    )}

                    <div style={{ width: '100%', marginTop: '24px' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '12px', color: 'var(--text-primary)' }}>Your Active API Keys</h4>
                      {developerKeys.length === 0 ? (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>You don't have any active API Keys yet.</p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                          {developerKeys.map(k => (
                            <div key={k.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                              <div>
                                <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{k.name}</strong>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                  <code>{k.masked_key}</code> • Created: {new Date(k.created_at).toLocaleDateString()}
                                </div>
                                {k.last_used && (
                                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                    Last used: {new Date(k.last_used).toLocaleString()}
                                  </div>
                                )}
                              </div>
                              <button
                                onClick={() => handleRevokeApiKey(k.id)}
                                style={{ background: 'transparent', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer', fontWeight: '500' }}
                              >
                                Revoke
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {settingsTab === 'Storage' && (
                <div className="settings-pane">
                  <div className="settings-row" style={{ flexDirection: 'column', gap: '12px', alignItems: 'flex-start' }}>
                    <div className="settings-info" style={{ width: '100%' }}>
                      <label style={{ display: 'flex', justifyContent: 'space-between' }}>Chat Storage <span>{sessions.length} conversation{sessions.length !== 1 ? 's' : ''} • {(() => { const bytes = JSON.stringify(sessions).length; return bytes > 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : (bytes / 1024).toFixed(1) + ' KB'; })()}</span></label>
                      <div style={{ width: '100%', height: '8px', background: 'var(--bg-primary)', borderRadius: '4px', marginTop: '8px', overflow: 'hidden' }}>
                        <div style={{ width: `${Math.min(Math.max((JSON.stringify(sessions).length / 1048576) * 100, 1), 100)}%`, height: '100%', background: '#10b981', borderRadius: '4px', transition: 'width 0.3s' }}></div>
                      </div>
                      <p style={{ marginTop: '4px' }}>Based on {sessions.reduce((acc, s) => acc + s.messages.length, 0)} total messages across all conversations.</p>
                    </div>
                  </div>
                  <div className="settings-row border-top">
                    <div className="settings-info">
                      <label>Clear browser cache</label>
                      <p>Removes temporary UI data. Your chats and settings remain safe in the cloud.</p>
                    </div>
                    <button className="danger-btn" onClick={() => { if (typeof caches !== 'undefined') { caches.keys().then(names => names.forEach(name => caches.delete(name))); } showNotification("Browser cache cleared successfully."); }}>Clear Cache</button>
                  </div>
                </div>
              )}

              {settingsTab === 'Safety' && (
                <div className="settings-pane">
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Explicit Content Filter</label>
                      <p>Block responses containing highly explicit material.</p>
                    </div>
                    <div className="toggle-switch">
                      <input type="checkbox" id="nsfw-filter-toggle" checked={prefs.nsfwFilter} onChange={e => setPrefs({ ...prefs, nsfwFilter: e.target.checked })} />
                      <label htmlFor="nsfw-filter-toggle"></label>
                    </div>
                  </div>
                  <div className="settings-row border-top">
                    <div className="settings-info">
                      <label>Safe Web Search</label>
                      <p>Force SafeSearch on live data queries.</p>
                    </div>
                    <div className="toggle-switch">
                      <input type="checkbox" id="safesearch-toggle" checked={prefs.safeSearch} onChange={e => setPrefs({ ...prefs, safeSearch: e.target.checked })} />
                      <label htmlFor="safesearch-toggle"></label>
                    </div>
                  </div>
                </div>
              )}

              {settingsTab === 'Security' && (
                <div className="settings-pane">
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Two-Factor Authentication (2FA)</label>
                      <p style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Require an authenticator app for login.</p>
                    </div>
                    <button className="settings-nav-btn" style={{ padding: '8px 16px', background: 'var(--text-primary)', color: 'var(--bg-primary)', borderRadius: '24px' }} onClick={async () => {
                      try {
                        const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/auth/2fa/generate', {
                          headers: {
                            'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`,
                            'ngrok-skip-browser-warning': 'true'
                          }
                        });
                        const data = await res.json();
                        if (data.status === "already_enabled") { showNotification("2FA is already enabled."); return; }
                        setTwoFactorSecret(data.secret);
                        setTwoFactorUri(data.totp_uri);
                        setTwoFactorQrCode(data.qr_code);
                        setShow2FA(true);
                      } catch (e) { showNotification("Failed to generate 2FA"); }
                    }}>Enable</button>
                  </div>

                  {show2FA && (
                    <div className="settings-row" style={{ flexDirection: 'column', alignItems: 'flex-start', background: 'var(--surface-bg)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)', marginTop: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                        <div style={{ background: 'rgba(168, 85, 247, 0.1)', padding: '8px', borderRadius: '50%' }}>
                          <ShieldCheck size={24} color="#a855f7" />
                        </div>
                        <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '600' }}>Setup Authenticator</h4>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '24px', width: '100%' }}>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px', textAlign: 'center', maxWidth: '400px' }}>
                          Scan the QR code below with your authenticator app (e.g. Google Authenticator, Authy, 1Password).
                        </p>
                        {twoFactorQrCode && (
                          <div style={{ background: 'white', padding: '16px', borderRadius: '16px', border: '1px solid var(--border-color)', display: 'inline-block', marginBottom: '16px' }}>
                            <img src={twoFactorQrCode} alt="2FA QR Code" style={{ width: '150px', height: '150px', display: 'block' }} />
                          </div>
                        )}
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Or enter the setup key manually:</p>
                      </div>

                      <div style={{ width: '100%', marginBottom: '24px' }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Secure Setup Key</label>
                        <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                          <input type="text" readOnly value={twoFactorSecret} style={{ flex: 1, padding: '12px 16px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', fontFamily: 'monospace', fontSize: '1.1rem', letterSpacing: '0.1em' }} />
                          <button className="send-btn" onClick={() => { navigator.clipboard.writeText(twoFactorSecret); showNotification('Setup key copied!'); }} style={{ padding: '0 20px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Copy size={16} /> Copy
                          </button>
                        </div>
                      </div>

                      <div style={{ width: '100%', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '8px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Verify Code</label>
                        <p style={{ marginBottom: '12px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Enter the 6-digit code generated by your app to verify setup.</p>

                        <div style={{ display: 'flex', gap: '12px' }}>
                          <input
                            type="text"
                            placeholder="000000"
                            maxLength="6"
                            value={twoFactorCode}
                            onChange={e => setTwoFactorCode(e.target.value.replace(/[^0-9]/g, ''))}
                            style={{ flex: 1, padding: '14px', background: 'var(--bg-primary)', border: '2px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', outline: 'none', letterSpacing: '0.5em', textAlign: 'center', fontSize: '1.25rem', fontWeight: '600', fontFamily: 'monospace', transition: 'border-color 0.2s' }}
                            onFocus={(e) => e.target.style.borderColor = '#a855f7'}
                            onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
                          />
                          <button
                            className="send-btn"
                            disabled={twoFactorCode.length !== 6}
                            onClick={async () => {
                              try {
                                const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/auth/2fa/verify', {
                                  method: 'POST',
                                  headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`,
                                    'ngrok-skip-browser-warning': 'true'
                                  },
                                  body: JSON.stringify({ code: twoFactorCode })
                                });
                                if (res.ok) { showNotification("2FA Successfully Enabled!"); setShow2FA(false); }
                                else { showNotification("Invalid code."); }
                              } catch (e) { showNotification("Error verifying code."); }
                            }}
                            style={{ padding: '0 24px', borderRadius: '8px', opacity: twoFactorCode.length !== 6 ? 0.6 : 1, cursor: twoFactorCode.length !== 6 ? 'not-allowed' : 'pointer', fontWeight: '600' }}
                          >
                            Verify & Enable
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="settings-row border-top">
                    <div className="settings-info">
                      <label>Change Password</label>
                      <p style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>Update your Davora account password.</p>
                    </div>
                    <button className="outline-btn" onClick={() => setShowPasswordUpdate(!showPasswordUpdate)}>Update</button>
                  </div>

                  {showPasswordUpdate && (
                    <div className="settings-row" style={{ flexDirection: 'column', alignItems: 'flex-start', background: 'var(--surface-bg)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <input type="password" placeholder="Current Password" className="premium-input-field" style={{ marginBottom: '8px', width: '100%' }} value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
                      <input type="password" placeholder="New Password" className="premium-input-field" style={{ marginBottom: '16px', width: '100%' }} value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                      <button className="send-btn" onClick={async () => {
                        try {
                          const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/auth/password/update', {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                              'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`,
                              'ngrok-skip-browser-warning': 'true'
                            },
                            body: JSON.stringify({ current_password: currentPassword, new_password: newPassword })
                          });
                          if (res.ok) { showNotification("Password updated!"); setShowPasswordUpdate(false); setCurrentPassword(""); setNewPassword(""); }
                          else { showNotification("Failed to update password."); }
                        } catch (e) { showNotification("Error updating password."); }
                      }}>Save Password</button>
                    </div>
                  )}

                  <div className="settings-row border-top">
                    <div className="settings-info">
                      <label>Biometric Unlock (FaceID / TouchID)</label>
                      <p>Securely unlock your workspace using your device's biometrics.</p>
                    </div>
                    <div className="toggle-switch">
                      <input
                        type="checkbox"
                        id="biometric-login-toggle"
                        checked={prefs.biometricLogin || false}
                        onChange={async (e) => {
                          const active = e.target.checked;
                          if (active) {
                            try {
                              const isNativeMobile = typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();

                              if (isNativeMobile) {
                                const { NativeBiometric } = await import('@capgo/capacitor-native-biometric');
                                const check = await NativeBiometric.isAvailable();
                                if (!check || !check.isAvailable) {
                                  showNotification("Biometric authentication (fingerprint/face) is not enrolled or available on this device.");
                                  return;
                                }

                                await NativeBiometric.verifyIdentity({
                                  reason: "Authenticate with biometrics to secure your Davora workspace",
                                  title: "Biometric Verification",
                                  subtitle: "Confirm your identity",
                                  description: "Scan your fingerprint or face to enable biometric unlock"
                                });

                                const currentToken = localStorage.getItem('davora_token') || '';
                                await NativeBiometric.setCredentials({
                                  username: userEmail || "davora_user",
                                  password: currentToken,
                                  server: "chat.davora.xyz"
                                });

                                localStorage.setItem('davora_biometric_token', currentToken);
                                localStorage.setItem('davora_biometric_enabled', 'true');
                                setPrefs({ ...prefs, biometricLogin: true });
                                showNotification("Biometrics enabled successfully!");
                                return;
                              }

                              // Desktop Web Browser fallback
                              if (!window.PublicKeyCredential) {
                                showNotification("Biometrics not supported on this device/browser.");
                                return;
                              }
                              const challenge = new Uint8Array(32);
                              window.crypto.getRandomValues(challenge);
                              const options = {
                                publicKey: {
                                  challenge,
                                  rp: { name: "Davora Workspace" },
                                  user: {
                                    id: new Uint8Array(16),
                                    name: userEmail || "user@davora.xyz",
                                    displayName: userEmail || "User"
                                  },
                                  pubKeyCredParams: [{ alg: -7, type: "public-key" }],
                                  authenticatorSelection: { userVerification: "required" },
                                  timeout: 60000
                                }
                              };
                              const credential = await navigator.credentials.create(options);
                              if (credential) {
                                const currentToken = localStorage.getItem('davora_token') || '';
                                localStorage.setItem('davora_biometric_token', currentToken);
                                localStorage.setItem('davora_biometric_enabled', 'true');
                                setPrefs({ ...prefs, biometricLogin: true });
                                showNotification("Biometrics enabled successfully!");
                              }
                            } catch (err) {
                              console.error("Biometric registration failed:", err);
                              showNotification("Biometric verification canceled or failed.");
                            }
                          } else {
                            const isNativeMobile = typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
                            if (isNativeMobile) {
                              try {
                                const { NativeBiometric } = await import('@capgo/capacitor-native-biometric');
                                await NativeBiometric.deleteCredentials({ server: "chat.davora.xyz" });
                              } catch (delErr) {}
                            }
                            localStorage.removeItem('davora_biometric_token');
                            localStorage.removeItem('davora_biometric_enabled');
                            setPrefs({ ...prefs, biometricLogin: false });
                            setIsAppLocked(false);
                            showNotification("Biometrics disabled.");
                          }
                        }}
                      />
                      <label htmlFor="biometric-login-toggle"></label>
                    </div>
                  </div>

                  <div className="settings-row border-top">
                    <button className="danger-btn" onClick={async () => {
                      try {
                        await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/auth/logout', {
                          method: 'POST',
                          headers: { 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`, 'ngrok-skip-browser-warning': 'true' }
                        });
                      } catch (e) { }
                      localStorage.clear();
                      document.cookie = "davora_auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.davora.xyz;";
                      const baseDomain = window.location.host.replace(/^(chat\.|login\.|signup\.|www\.)/, ''); window.location.href = `${window.location.protocol}//login.${baseDomain}`;
                    }}>Sign out of all devices</button>
                  </div>
                </div>
              )}

              {settingsTab === 'Parental controls' && (
                <div className="settings-pane">
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Require PIN</label>
                      <p>Require a 4-digit PIN to access Davora.</p>
                    </div>
                    <div className="toggle-switch">
                      <input type="checkbox" id="pin-toggle" checked={prefs.requirePin} onChange={e => setPrefs({ ...prefs, requirePin: e.target.checked })} />
                      <label htmlFor="pin-toggle"></label>
                    </div>
                  </div>
                  <div className="settings-row border-top">
                    <div className="settings-info">
                      <label>Strict Time Limits</label>
                      <p>Disable access outside of configured hours.</p>
                    </div>
                    <div className="toggle-switch">
                      <input type="checkbox" id="time-limit-toggle" checked={prefs.strictTimeLimits} onChange={e => setPrefs({ ...prefs, strictTimeLimits: e.target.checked })} />
                      <label htmlFor="time-limit-toggle"></label>
                    </div>
                  </div>
                </div>
              )}

              {settingsTab === 'Trusted contact' && (
                <div className="settings-pane">
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Recovery Email</label>
                      <p>Add a secondary email for account recovery.</p>
                    </div>
                  </div>
                  <div className="settings-row" style={{ paddingTop: 0 }}>
                    <input className="premium-input-field" type="email" placeholder="trusted@example.com" style={{ width: '100%' }} value={prefs.recoveryEmail} onChange={e => setPrefs({ ...prefs, recoveryEmail: e.target.value })} />
                  </div>
                  <div className="settings-row border-top">
                    <button className="settings-nav-btn" style={{ width: '100%', justifyContent: 'center', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px' }} onClick={() => showNotification("Recovery contact saved.")}>Save Contact</button>
                  </div>
                </div>
              )}

              {settingsTab === 'Tasks' && (
                <div className="settings-pane">
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Scheduled Tasks</label>
                      <p>View or cancel tasks you've scheduled.</p>
                    </div>
                  </div>
                  {scheduledTasks.length === 0 ? (
                    <div className="settings-row"><p style={{ color: 'var(--text-secondary)' }}>No scheduled tasks.</p></div>
                  ) : (
                    scheduledTasks.map(t => (
                      <div className="settings-row" key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <p style={{ fontWeight: '500', marginBottom: '4px' }}>{t.prompt}</p>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Scheduled for: {t.scheduled_for}</span>
                        </div>
                        <button className="danger-btn" style={{ padding: '6px 12px', width: 'auto' }} onClick={async () => {
                          await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz'}/api/schedule/${t.id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`, 'ngrok-skip-browser-warning': 'true' } });
                          setScheduledTasks(scheduledTasks.filter(st => st.id !== t.id));
                          showNotification('Task canceled successfully.');
                        }}>Cancel</button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {settingsTab === 'Reports' && (
                <div className="settings-pane" style={{ gap: '20px' }}>
                  <div className="settings-row">
                    <div className="settings-info">
                      <label>Feedback & Bug Reports</label>
                      <p>Share your ideas, suggestions, or report any issues directly to the team.</p>
                    </div>
                  </div>

                  <div className="settings-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '10px' }}>
                    <textarea
                      placeholder="Got suggestions, feedback or found a bug? Tell us here..."
                      className="custom-instructions-input"
                      style={{ width: '100%', minHeight: '80px', borderRadius: '8px', padding: '10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', resize: 'vertical' }}
                      value={reportText}
                      onChange={e => setReportText(e.target.value)}
                      disabled={isSubmittingReport}
                    />
                    <button
                      className="settings-nav-btn"
                      style={{ padding: '8px 16px', background: 'var(--text-primary)', color: 'var(--bg-primary)', border: 'none', borderRadius: '8px', cursor: isSubmittingReport ? 'not-allowed' : 'pointer', fontWeight: '600', alignSelf: 'flex-start', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: isSubmittingReport ? 0.6 : 1 }}
                      disabled={isSubmittingReport}
                      onClick={async () => {
                        if (!reportText.trim()) return;
                        setIsSubmittingReport(true);
                        try {
                          const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/report', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}` },
                            body: JSON.stringify({ description: reportText })
                          });

                          if (res.status === 429) {
                            showNotification("Too many submissions. Please try again in an hour.");
                          } else if (res.ok) {
                            const newReport = await res.json();
                            setIssueReports(prev => [{ id: newReport.id, ticket_code: newReport.ticket_code, description: reportText }, ...prev]);
                            setReportText("");
                            showNotification('Feedback submitted! Thank you.');
                          } else {
                            showNotification('Failed to submit feedback.');
                          }
                        } catch (e) {
                          showNotification('Failed to submit feedback.');
                        } finally {
                          setIsSubmittingReport(false);
                        }
                      }}
                    >
                      {isSubmittingReport ? (
                        <>
                          <Loader2 size={16} className="animate-spin" /> Submitting...
                        </>
                      ) : (
                        "Submit Feedback"
                      )}
                    </button>
                  </div>

                  <div style={{ height: '1px', background: 'var(--border-color)', margin: '10px 0' }}></div>

                  <div className="settings-info">
                    <label style={{ fontSize: '0.95rem' }}>Your past submissions</label>
                  </div>

                  {issueReports.length === 0 ? (
                    <div className="settings-row"><p style={{ color: 'var(--text-secondary)' }}>No reports submitted.</p></div>
                  ) : (
                    issueReports.map(r => (
                      <div className="settings-row" key={r.id}>
                        <p>{r.description}</p>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Ticket: {r.ticket_code || `TICK-${r.id}`}</span>
                      </div>
                    ))
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Dynamic Feature Modals */}
      {activeModal === 'projects' && (
        <ProjectsPage
          projects={projectsList}
          sessions={sessions}
          projectMeta={projectMeta}
          projectFiles={projectFiles}
          onClose={() => setActiveModal(null)}
          onCreate={createProjectFromPage}
          onSaveExisting={saveExistingProject}
          onDelete={deleteProjectFromPage}
          notify={showNotification}
        />
      )}
      {activeModal && activeModal !== 'projects' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: activeModal === 'upgrade' ? '920px' : '600px', width: '92%' }}>
            <div className="modal-header">
              <h2>
                {activeModal === 'library' && 'Prompt Library'}
                {activeModal === 'apps' && 'Connected Apps'}
                {activeModal === 'codex' && 'Code Snippets'}
                {activeModal === 'memory' && 'Davora Memory'}
                {activeModal === 'sessions' && 'Active Sessions'}
                {activeModal === 'schedule' && 'Schedule Task'}
                {activeModal === 'report' && 'Report Issue'}
                {activeModal === 'share' && 'Share Chat'}
                {activeModal === 'archived' && 'Archived chats'}
                {activeModal === 'upgrade' && 'Upgrade your plan'}
              </h2>
              <button className="icon-action-btn" onClick={() => setActiveModal(null)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              {activeModal === 'archived' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {archivedSessions.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No archived chats.</p>
                  ) : archivedSessions.map(session => (
                    <div key={session.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '12px', background: 'var(--bg-primary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <button
                        style={{ flex: 1, minWidth: 0, background: 'transparent', border: 'none', color: 'inherit', textAlign: 'left', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.95rem', padding: 0 }}
                        onClick={() => { setActiveSessionId(session.id); setActiveModal(null); if (window.innerWidth < 768) setSidebarOpen(false); }}
                      >
                        {session.title}
                      </button>
                      <button
                        className="outline-btn"
                        style={{ fontSize: '0.8rem', padding: '6px 12px', flexShrink: 0 }}
                        onClick={() => unarchiveSession(session.id)}
                      >
                        Unarchive
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {activeModal === 'library' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Select a predefined AI persona to start chatting.</p>
                  {['Software Engineer', 'Creative Writer', 'Data Analyst', 'Financial Advisor', 'Therapist'].map(role => (
                    <button key={role} className="sidebar-nav-btn outline-btn" onClick={() => { setPrefs({ ...prefs, customInstructions: `Act as a senior ${role}.` }); setActiveModal(null); showNotification(`${role} persona activated!`); }}>
                      <Bot size={16} /> {role}
                    </button>
                  ))}
                </div>
              )}
              {activeModal === 'apps' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Connect third-party services to Davora.</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--bg-primary)', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}><Link size={18} /> Google Drive <span style={{ color: '#f59e0b', fontSize: '0.7rem', background: 'rgba(245,158,11,0.1)', padding: '2px 6px', borderRadius: '12px' }}>Soon</span></div>
                    <button className="outline-btn" style={{ fontSize: '0.8rem', padding: '4px 12px', opacity: 0.5, cursor: 'not-allowed' }} disabled>Connect</button>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--bg-primary)', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}><Code size={18} /> GitHub Repo <span style={{ color: '#f59e0b', fontSize: '0.7rem', background: 'rgba(245,158,11,0.1)', padding: '2px 6px', borderRadius: '12px' }}>Soon</span></div>
                    <button className="outline-btn" style={{ fontSize: '0.8rem', padding: '4px 12px', opacity: 0.5, cursor: 'not-allowed' }} disabled>Connect</button>
                  </div>
                </div>
              )}
              {activeModal === 'codex' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {codexSnippets.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Your securely saved code snippets.</p>
                      {codexSnippets.map(snippet => (
                        <div key={snippet.id} style={{ background: 'var(--bg-primary)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{snippet.language.toUpperCase()}</strong>
                            {snippet.is_safe === 0 && <span style={{ color: '#ef4444', fontSize: '0.7rem', padding: '2px 6px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '12px' }}>Flagged: Unsafe</span>}
                          </div>
                          <div style={{ background: 'var(--bg-secondary)', padding: '8px', borderRadius: '4px', fontSize: '0.8rem', fontFamily: 'monospace', color: 'var(--text-secondary)', maxHeight: '100px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {snippet.code}
                          </div>
                          <button className="outline-btn" style={{ fontSize: '0.8rem', padding: '4px', alignSelf: 'flex-start' }} onClick={() => { navigator.clipboard.writeText(snippet.code); showNotification('Snippet copied!'); }}>
                            <Copy size={14} style={{ marginRight: '4px', display: 'inline-block', verticalAlign: 'middle' }} /> Copy Code
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="canvas-empty-state">
                      <Code size={32} className="text-secondary mb-4" />
                      <h3>Code Snippet Vault</h3>
                      <p>Code blocks you save from chats will appear here.</p>
                    </div>
                  )}
                </div>
              )}
              {activeModal === 'memory' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Facts and preferences Davora has learned about you.</p>
                  {(prefs.customInstructions || prefs.nickname || prefs.occupation || prefs.aboutYou) ? (
                    <div style={{ padding: '12px', background: 'var(--bg-primary)', borderRadius: '8px', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {prefs.nickname && <div><strong>Nickname:</strong> {prefs.nickname}</div>}
                      {prefs.occupation && <div><strong>Occupation:</strong> {prefs.occupation}</div>}
                      {prefs.aboutYou && <div><strong>About:</strong> {prefs.aboutYou}</div>}
                      {prefs.customInstructions && <div><strong>Instructions:</strong> {prefs.customInstructions}</div>}
                    </div>
                  ) : (
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Davora hasn't learned any custom memory yet.</p>
                  )}
                  <button onClick={() => { setPrefs({ ...prefs, customInstructions: '', nickname: '', occupation: '', aboutYou: '' }); showNotification('Memory cleared.'); setActiveModal(null); }} className="danger-btn" style={{ alignSelf: 'flex-start', marginTop: '8px' }}>Clear Memory</button>
                </div>
              )}
              {activeModal === 'sessions' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ padding: '12px', background: 'var(--bg-primary)', borderRadius: '8px', border: '1px solid #10b981' }}>
                    <p style={{ fontWeight: '600', marginBottom: '4px', display: 'flex', justifyContent: 'space-between' }}>Current Device <span style={{ color: '#10b981', fontSize: '0.8rem' }}>Active</span></p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{userEmail || 'User'} • {new Date().toLocaleDateString()}</p>
                  </div>
                  <button className="danger-btn" onClick={() => { document.cookie = "davora_auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.davora.xyz;"; const baseDomain = window.location.host.replace(/^(chat\.|login\.|signup\.|www\.)/, ''); window.location.href = `${window.location.protocol}//login.${baseDomain}`; }}>Sign Out Everywhere</button>
                </div>
              )}
              {activeModal === 'schedule' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Schedule this task to run automatically later.</p>
                  <input type="text" className="sidebar-search-input" style={{ padding: '12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)' }} placeholder="Task prompt" value={schedulePrompt} onChange={e => setSchedulePrompt(e.target.value)} />
                  <input type="datetime-local" className="sidebar-search-input" style={{ padding: '12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)' }} value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} />
                  <button className="send-btn" onClick={async () => {
                    if (!schedulePrompt || !scheduleTime) return;
                    try {
                      await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/schedule', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}` },
                        body: JSON.stringify({ prompt: schedulePrompt, scheduled_for: scheduleTime })
                      });
                      setActiveModal(null);
                      setSchedulePrompt("");
                      setScheduleTime("");
                      showNotification('Task scheduled!');
                    } catch (e) { showNotification('Scheduling failed'); }
                  }} style={{ padding: '12px' }}>Confirm Schedule</button>
                </div>
              )}
              {activeModal === 'report' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <textarea
                    rows={4}
                    placeholder="Describe the issue..."
                    className="custom-instructions-input"
                    value={reportText}
                    onChange={e => setReportText(e.target.value)}
                    disabled={isSubmittingReport}
                  />
                  <button
                    className="danger-btn"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: isSubmittingReport ? 0.6 : 1, cursor: isSubmittingReport ? 'not-allowed' : 'pointer' }}
                    disabled={isSubmittingReport}
                    onClick={async () => {
                      if (!reportText) return;
                      setIsSubmittingReport(true);
                      try {
                        const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/report', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}` },
                          body: JSON.stringify({ description: reportText })
                        });

                        if (res.status === 429) {
                          showNotification("Too many submissions. Please try again in an hour.");
                        } else if (res.ok) {
                          const newReport = await res.json();
                          setIssueReports(prev => [{ id: newReport.id, ticket_code: newReport.ticket_code, description: reportText }, ...prev]);
                          setActiveModal(null);
                          setReportText("");
                          showNotification('Issue reported to engineering.');
                        } else {
                          showNotification('Failed to submit report.');
                        }
                      } catch (e) {
                        showNotification('Report failed');
                      } finally {
                        setIsSubmittingReport(false);
                      }
                    }}
                  >
                    {isSubmittingReport ? (
                      <>
                        <Loader2 size={16} className="animate-spin" /> Reporting...
                      </>
                    ) : (
                      "Submit Report"
                    )}
                  </button>
                </div>
              )}
              {activeModal === 'share' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', textAlign: 'center' }}>
                  <Globe size={48} className="text-secondary mb-2" />
                  <p>Generate a public link to share this conversation.</p>
                  <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                    {shareLink ? (
                      <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center' }}>
                        <input
                          type="text"
                          readOnly
                          value={shareLink}
                          style={{
                            width: '100%',
                            padding: '12px 48px 12px 12px',
                            background: 'var(--bg-primary)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '8px',
                            color: 'var(--text-primary)',
                            fontSize: '0.85rem',
                            textOverflow: 'ellipsis',
                            overflow: 'hidden',
                            whiteSpace: 'nowrap'
                          }}
                        />
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(shareLink);
                            showNotification('Link copied!');
                            setActiveModal(null);
                            setShareLink('');
                          }}
                          style={{
                            position: 'absolute',
                            right: '4px',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--text-secondary)',
                            padding: '8px',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'color 0.2s, background-color 0.2s'
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.backgroundColor = 'var(--surface-bg)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
                          title="Copy link"
                        >
                          <Copy size={18} />
                        </button>
                      </div>
                    ) : (
                      <button className="primary-action-btn" style={{ width: '100%', padding: '12px' }} onClick={async () => {
                        if (!activeSessionId) {
                          showNotification('No active chat to share.');
                          return;
                        }
                        try {
                          const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/share', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}` },
                            body: JSON.stringify({ session_id: activeSessionId })
                          });
                          if (res.ok) {
                            const data = await res.json();
                            const origin = typeof window !== 'undefined' ? window.location.origin : 'https://chat.davora.xyz';
                            setShareLink(`${origin}/share/${data.share_id}`);
                            showNotification('Share link generated!');
                          } else {
                            showNotification('Failed to generate share link.');
                          }
                        } catch (e) { showNotification('Error sharing chat.'); }
                      }}>Generate Link</button>
                    )}
                  </div>
                </div>
              )}
              {activeModal === 'upgrade' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', margin: '0 0 4px 0' }}>
                    Choose the plan that fits your intelligence requirements.
                  </p>

                  <div className="pricing-grid-container">

                    {/* Free Plan */}
                    <div className="pricing-card-clean">
                      <div className="pricing-card-top">
                        <div className="pricing-tier-title-row">
                          <h3 className="pricing-tier-name">Free</h3>
                        </div>
                        <p className="pricing-tier-desc">Explore core capabilities.</p>
                        <div className="pricing-price-box">
                          <span className="pricing-price-amount">$0</span>
                          <span className="pricing-price-period">USD / mo</span>
                        </div>
                        <button className="pricing-action-btn active-plan" disabled>
                          {!subscriptionPlan || subscriptionPlan.includes("Free") ? "Your current plan" : "Included"}
                        </button>
                        <p className="pricing-feature-header">Included features</p>
                        <ul className="pricing-feature-list">
                          {freeFeatures.map((feat, idx) => (
                            <li key={idx} className="pricing-feature-item">
                              <Check size={14} className="pricing-feature-check" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Basic Plan */}
                    <div className="pricing-card-clean">
                      <div className="pricing-card-top">
                        <div className="pricing-tier-title-row">
                          <h3 className="pricing-tier-name">Basic</h3>
                        </div>
                        <p className="pricing-tier-desc">More limits & faster responses.</p>
                        <div className="pricing-price-box">
                          <span className="pricing-price-amount">${basicPrice}</span>
                          <span className="pricing-price-period">USD / mo</span>
                        </div>
                        <button
                          className={`pricing-action-btn ${subscriptionPlan?.includes("Basic") ? "active-plan" : "upgrade-secondary"}`}
                          onClick={() => { if (!subscriptionPlan?.includes("Basic")) { handleUpgrade("basic"); setActiveModal(null); } }}
                          disabled={subscriptionPlan?.includes("Basic")}
                        >
                          {subscriptionPlan?.includes("Basic") ? "Your current plan" : "Upgrade to Basic"}
                        </button>
                        <p className="pricing-feature-header">Everything in Free, plus</p>
                        <ul className="pricing-feature-list">
                          <li className="pricing-feature-item">
                            <Check size={14} className="pricing-feature-check" />
                            <span>100 messages / day</span>
                          </li>
                          <li className="pricing-feature-item">
                            <Check size={14} className="pricing-feature-check" />
                            <span>10 photo uploads / day</span>
                          </li>
                          <li className="pricing-feature-item">
                            <Check size={14} className="pricing-feature-check" />
                            <span>Priority model queue</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Pro Plan (Featured) */}
                    <div className="pricing-card-clean featured">
                      <div className="pricing-card-top">
                        <div className="pricing-tier-title-row">
                          <h3 className="pricing-tier-name">Pro</h3>
                          <span className="pricing-badge-subtle">Popular</span>
                        </div>
                        <p className="pricing-tier-desc">Maximum power & reasoning.</p>
                        <div className="pricing-price-box">
                          <span className="pricing-price-amount">${proPrice}</span>
                          <span className="pricing-price-period">USD / mo</span>
                        </div>
                        <button
                          className={`pricing-action-btn ${subscriptionPlan?.includes("Pro") ? "active-plan" : "upgrade-primary"}`}
                          onClick={() => { if (!subscriptionPlan?.includes("Pro")) { handleUpgrade("pro"); setActiveModal(null); } }}
                          disabled={subscriptionPlan?.includes("Pro")}
                        >
                          {subscriptionPlan?.includes("Pro") ? "Your current plan" : "Upgrade to Pro"}
                        </button>
                        <p className="pricing-feature-header">Everything in Basic, plus</p>
                        <ul className="pricing-feature-list">
                          <li className="pricing-feature-item">
                            <Check size={14} className="pricing-feature-check" />
                            <span>Unlimited chat messages</span>
                          </li>
                          <li className="pricing-feature-item">
                            <Check size={14} className="pricing-feature-check" />
                            <span>Unlimited photo generation</span>
                          </li>
                          <li className="pricing-feature-item">
                            <Check size={14} className="pricing-feature-check" />
                            <span>Priority reasoning access</span>
                          </li>
                          <li className="pricing-feature-item">
                            <Check size={14} className="pricing-feature-check" />
                            <span>Canvas workspace tools</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Premium Plan */}
                    <div className="pricing-card-clean">
                      <div className="pricing-card-top">
                        <div className="pricing-tier-title-row">
                          <h3 className="pricing-tier-name">Premium</h3>
                        </div>
                        <p className="pricing-tier-desc">Complete access to all elite features.</p>
                        <div className="pricing-price-box">
                          <span className="pricing-price-amount">${premiumPrice}</span>
                          <span className="pricing-price-period">USD / mo</span>
                        </div>
                        <button
                          className={`pricing-action-btn ${subscriptionPlan?.includes("Premium") ? "active-plan" : "upgrade-secondary"}`}
                          onClick={() => { if (!subscriptionPlan?.includes("Premium")) { handleUpgrade("premium"); setActiveModal(null); } }}
                          disabled={subscriptionPlan?.includes("Premium")}
                        >
                          {subscriptionPlan?.includes("Premium") ? "Your current plan" : "Upgrade to Premium"}
                        </button>
                        <p className="pricing-feature-header">Everything in Pro, plus</p>
                        <ul className="pricing-feature-list">
                          <li className="pricing-feature-item">
                            <Check size={14} className="pricing-feature-check" />
                            <span>Everything unlocked</span>
                          </li>
                          <li className="pricing-feature-item">
                            <Check size={14} className="pricing-feature-check" />
                            <span>Max priority compute speeds</span>
                          </li>
                          <li className="pricing-feature-item">
                            <Check size={14} className="pricing-feature-check" />
                            <span>Early access to new models</span>
                          </li>
                          <li className="pricing-feature-item">
                            <Check size={14} className="pricing-feature-check" />
                            <span>24/7 dedicated support</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                  </div>

                  {/* Trust Footer */}
                  <div className="pricing-footer-trust">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <ShieldCheck size={14} /> Encrypted & secure checkout via Flutterwave
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Clock size={14} /> Cancel or switch plans anytime
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showPrivateOnboarding && (
        <div className="modal-overlay" style={{ backdropFilter: 'blur(12px)', backgroundColor: 'rgba(0, 0, 0, 0.75)', zIndex: 1100 }}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px', width: '90%', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)', background: '#171717', display: 'flex', flexDirection: 'column', gap: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'center', flexDirection: 'column' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#fff', textAlign: 'center', margin: 0 }}>Temporary Chat</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div style={{ color: '#a3a3a3', marginTop: '3px' }}>
                  <Clock size={20} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ color: '#f5f5f5', fontWeight: '600', fontSize: '0.95rem' }}>Not in history</span>
                  <span style={{ color: '#a3a3a3', fontSize: '0.85rem', lineHeight: '1.4' }}>Temporary chats won't appear in your history. For safety purposes, we may keep a copy of your chat for up to 30 days.</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div style={{ color: '#a3a3a3', marginTop: '3px' }}>
                  <BrainCircuit size={20} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ color: '#f5f5f5', fontWeight: '600', fontSize: '0.95rem' }}>No model training</span>
                  <span style={{ color: '#a3a3a3', fontSize: '0.85rem', lineHeight: '1.4' }}>Temporary chats won't be used to improve our models.</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div style={{ color: '#a3a3a3', marginTop: '3px' }}>
                  <Database size={20} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ color: '#f5f5f5', fontWeight: '600', fontSize: '0.95rem' }}>Memory off</span>
                  <span style={{ color: '#a3a3a3', fontSize: '0.85rem', lineHeight: '1.4' }}>While in a temporary chat, Davora won't use or update its memory. Custom instructions will still be followed if you have them enabled.</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                localStorage.setItem('davora_seen_private_onboarding', 'true');
                setShowPrivateOnboarding(false);
              }}
              style={{
                marginTop: '12px',
                width: '100%',
                padding: '12px',
                borderRadius: '9999px',
                background: '#ececec',
                color: '#0f0f0f',
                fontWeight: '600',
                fontSize: '0.95rem',
                border: 'none',
                cursor: 'pointer',
                transition: 'background 0.2s',
                textAlign: 'center'
              }}
              onMouseEnter={(e) => e.target.style.background = '#ffffff'}
              onMouseLeave={(e) => e.target.style.background = '#ececec'}
            >
              Continue
            </button>

          </div>
        </div>
      )}

      {/* 2026 Right Canvas Panel */}
      <aside className={`canvas-panel ${canvasOpen ? 'open' : 'closed'}`}>
        <div className="canvas-header">
          <div className="canvas-title">
            <Folder size={16} /> Canvas Workspace
            <span className="canvas-version-badge"><FileClock size={12} /> v1.0</span>
          </div>
          <button onClick={() => setCanvasOpen(false)} className="icon-action-btn"><X size={18} /></button>
        </div>
        <div className="canvas-body">
          {selectedArtifactId ? (
            (() => {
              const artifact = canvasArtifacts.find(a => a.id === selectedArtifactId);
              if (!artifact) {
                setSelectedArtifactId(null);
                return null;
              }
              const versions = artifactVersions[selectedArtifactId] || [];

              return (
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '16px', padding: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button
                      onClick={() => setSelectedArtifactId(null)}
                      style={{
                        background: 'transparent',
                        border: '1px solid var(--border-color)',
                        borderRadius: '6px',
                        padding: '6px 12px',
                        color: 'var(--text-primary)',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      ← Back
                    </button>
                    <span className="canvas-version-badge" style={{ fontSize: '0.75rem', background: 'rgba(168,85,247,0.1)', color: '#a855f7', padding: '4px 8px', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <FileClock size={12} /> v{versions.length}.0
                    </span>
                  </div>

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Content Editor</label>
                    <textarea
                      value={editCanvasText}
                      onChange={(e) => setEditCanvasText(e.target.value)}
                      style={{
                        width: '100%',
                        flex: 1,
                        background: 'rgba(255,255,255,0.03)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        padding: '12px',
                        fontFamily: 'monospace',
                        fontSize: '0.85rem',
                        minHeight: '260px',
                        resize: 'none',
                        outline: 'none'
                      }}
                    />
                    <button
                      onClick={() => {
                        const newVersion = {
                          versionId: Date.now().toString(),
                          content: editCanvasText,
                          date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        };
                        setArtifactVersions(prev => ({
                          ...prev,
                          [selectedArtifactId]: [newVersion, ...(prev[selectedArtifactId] || [])]
                        }));
                        setCanvasArtifacts(prev => prev.map(a => a.id === selectedArtifactId ? { ...a, content: editCanvasText } : a));
                        showNotification("New version saved!");
                      }}
                      style={{
                        alignSelf: 'flex-end',
                        background: '#ffffff',
                        color: '#000000',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '8px 16px',
                        fontWeight: '600',
                        fontSize: '0.85rem',
                        cursor: 'pointer'
                      }}
                    >
                      Save Version
                    </button>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileClock size={14} /> History Timeline
                    </label>
                    <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
                      {versions.map((ver, idx) => (
                        <button
                          key={ver.versionId}
                          onClick={() => {
                            setEditCanvasText(ver.content);
                            showNotification(`Loaded version from ${ver.date}`);
                          }}
                          style={{
                            flexShrink: 0,
                            background: editCanvasText === ver.content ? 'rgba(168, 85, 247, 0.15)' : 'rgba(255,255,255,0.03)',
                            border: editCanvasText === ver.content ? '1px solid #a855f7' : '1px solid var(--border-color)',
                            borderRadius: '6px',
                            padding: '8px 12px',
                            color: editCanvasText === ver.content ? '#a855f7' : 'var(--text-primary)',
                            fontSize: '0.75rem',
                            textAlign: 'left',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px'
                          }}
                        >
                          <strong>v{versions.length - idx}.0</strong>
                          <span style={{ fontSize: '0.65rem', opacity: 0.6 }}>{ver.date.split(' ')[1]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            canvasArtifacts.length === 0 ? (
              <div className="canvas-empty-state">
                <Bookmark size={32} className="text-secondary mb-4" />
                <h3>No Artifacts Saved</h3>
                <p>Click the bookmark icon on any AI message to save it to your persistent Canvas workspace.</p>
              </div>
            ) : (
              <div className="canvas-artifacts-list">
                {canvasArtifacts.map(artifact => (
                  <div key={artifact.id} className="canvas-artifact-card" style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{artifact.date}</span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => copyToClipboard(artifact.content, `canvas-${artifact.id}`)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                          {copiedId === `canvas-${artifact.id}` ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                        </button>
                        <button onClick={() => setCanvasArtifacts(prev => prev.filter(a => a.id !== artifact.id))} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div
                      onClick={() => {
                        setSelectedArtifactId(artifact.id);
                        setEditCanvasText(artifact.content);
                        if (!artifactVersions[artifact.id]) {
                          setArtifactVersions(prev => ({
                            ...prev,
                            [artifact.id]: [{
                              versionId: artifact.id,
                              content: artifact.content,
                              date: artifact.date
                            }]
                          }));
                        }
                      }}
                      style={{ fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap', maxHeight: '200px', overflowY: 'auto', cursor: 'pointer' }}
                    >
                      {artifact.content.substring(0, 300)}{artifact.content.length > 300 ? '...' : ''}
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </aside>

      {/* 2026 Command Palette (Omnibar) */}
      {showCmdPalette && (
        <div className="cmd-palette-overlay" onClick={() => setShowCmdPalette(false)}>
          <div className="cmd-palette-content" onClick={e => e.stopPropagation()}>
            <div className="cmd-header">
              <Search size={18} className="text-secondary" />
              <input autoFocus type="text" placeholder="Search chats or type a command..." className="cmd-input" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              <div className="cmd-badge">ESC</div>
            </div>
            <div className="cmd-body">
              <p className="cmd-label">Quick Actions</p>
              <button className="cmd-item" onClick={() => { startNewChat(); setShowCmdPalette(false); }}>
                <PlusCircle size={16} /> New Chat
              </button>
              <button className="cmd-item" onClick={() => { setInputMode('deep'); setShowCmdPalette(false); }}>
                <Activity size={16} /> Switch to Deep Think Mode
              </button>
              <button className="cmd-item" onClick={() => { setShowSettings(true); setMobileSettingsView('menu'); setShowCmdPalette(false); }}>
                <Settings size={16} /> Open Settings
              </button>
              <p className="cmd-label">Recent Chats</p>
              {filteredSessions.slice(0, 3).map(session => (
                <button key={session.id} className="cmd-item" onClick={() => { setActiveSessionId(session.id); setShowCmdPalette(false); }}>
                  <MessageSquare size={16} /> {session.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {activeLightboxImg && (
        <div
          onClick={() => setActiveLightboxImg(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0, 0, 0, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            cursor: 'zoom-out'
          }}
        >
          <img
            src={activeLightboxImg}
            alt="Enlarged view"
            style={{
              maxWidth: '90%',
              maxHeight: '90%',
              borderRadius: '8px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
              objectFit: 'contain'
            }}
          />
        </div>
      )}

      {/* Executive Biometric App Lock Screen */}
      {isAppLocked && (
        <div className="davora-lock-screen">
          <div className="davora-lock-card">
            {/* Top Security Badge */}
            <div className="davora-lock-badge">
              <ShieldCheck size={14} color="#818cf8" strokeWidth={2.2} />
              <span>Encrypted Session</span>
            </div>

            {/* Central Biometric Interactive Sensor */}
            <div
              className="davora-lock-sensor-wrap"
              onClick={triggerBiometricUnlock}
              title="Tap to authenticate"
              role="button"
              aria-label="Tap to unlock with fingerprint"
            >
              <div className="davora-lock-sensor-halo"></div>
              <div className="davora-lock-sensor-circle">
                <Fingerprint size={42} color="#c7d2fe" strokeWidth={1.5} />
              </div>
            </div>

            <h2 className="davora-lock-title">Davora Locked</h2>
            <p className="davora-lock-desc">
              Touch the fingerprint sensor or use Face ID to continue
            </p>

            <button
              type="button"
              className="davora-lock-action-btn"
              onClick={triggerBiometricUnlock}
            >
              <Fingerprint size={18} color="#818cf8" strokeWidth={2} />
              <span>Verify Biometrics</span>
            </button>

            <button
              type="button"
              className="davora-lock-signout-btn"
              onClick={async () => {
                try {
                  await fetch((process.env.NEXT_PUBLIC_API_URL || 'https://api.davora.xyz') + '/api/auth/logout', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${(localStorage.getItem('davora_token') || '')}`, 'ngrok-skip-browser-warning': 'true' }
                  });
                } catch (e) {}
                localStorage.clear();
                document.cookie = "davora_auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.davora.xyz;";
                const baseDomain = window.location.host.replace(/^(chat\.|login\.|signup\.|www\.)/, '');
                window.location.href = `${window.location.protocol}//login.${baseDomain}`;
              }}
            >
              Sign out of account
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
