import React, { useState, useEffect, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Church, 
  Calendar, 
  Users, 
  Heart, 
  MapPin, 
  Phone, 
  Mail, 
  ChevronRight, 
  Menu, 
  X, 
  Clock, 
  BookOpen,
  Anchor,
  ShieldCheck,
  Flame,
  LogIn,
  LogOut,
  Settings,
  Plus,
  Trash2,
  Save,
  Check,
  ArrowRight,
  User as UserIcon
} from 'lucide-react';
import { getDailyDevotional } from './lib/gemini';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User,
  doc,
  getDoc,
  setDoc,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  handleFirestoreError,
  OperationType
} from './lib/firebase';

interface Devotional {
  verse: string;
  reference: string;
  reflection: string;
  prayer: string;
}

interface Registration {
  id?: string;
  fullName: string;
  email: string;
  phone: string;
  address?: string;
  prayerRequest?: string;
  createdAt?: any;
}

interface Event {
  id?: string;
  title: string;
  date: string;
  desc: string;
  status: 'Upcoming' | 'Past';
  createdAt?: any;
}

interface AuthContextType {
  user: User | null;
  role: string | null;
  loading: boolean;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const userPath = `users/${u.uid}`;
        try {
          const userDoc = await getDoc(doc(db, 'users', u.uid));
          if (userDoc.exists()) {
            setRole(userDoc.data().role);
          } else {
            const newRole = u.email === "mbajehu@gmail.com" ? 'admin' : 'member';
            const userData = {
              uid: u.uid,
              email: u.email,
              displayName: u.displayName,
              role: newRole,
              createdAt: new Date().toISOString()
            };
            try {
              await setDoc(doc(db, 'users', u.uid), userData);
              setRole(newRole);
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, userPath);
            }
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, userPath);
        }
      } else {
        setRole(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Sign in error:", error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, signIn, logout }}>
      {children}
    </AuthContext.Provider>
  );
};


const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, role, signIn, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#' },
    { name: 'About', href: '#about' },
    { name: 'Services', href: '#services' },
    { name: 'Events', href: '#events' },
    { name: 'Ministries', href: '#ministries' },
    { name: 'Pastor', href: '#pastor' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-slate-900/95 py-3 shadow-lg' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-1.5">
              <span className="font-display text-white text-sm sm:text-base font-bold tracking-tighter leading-tight">
                THE ARK <span className="text-gold-500">OF GOD</span>
              </span>
              <span className="text-[10px] text-gold-400 font-sans tracking-widest uppercase font-bold leading-relaxed">
                Covenant Salvation & Evangelist Ministry
              </span>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={link.href} 
                className="text-slate-200 hover:text-gold-400 font-medium transition-colors text-sm uppercase tracking-widest"
              >
                {link.name}
              </a>
            ))}

            {user ? (
              <div className="flex items-center gap-4">
                {(role === 'admin' || role === 'pastor') && (
                  <a href="#pastor-dashboard" className="text-gold-400 hover:text-gold-300">
                    <Settings className="h-5 w-5" />
                  </a>
                )}
                <button 
                  onClick={logout}
                  className="text-slate-200 hover:text-white flex items-center gap-2 text-sm font-bold"
                >
                  <LogOut className="h-4 w-4" /> LOGOUT
                </button>
              </div>
            ) : (
              <button 
                onClick={signIn}
                className="text-slate-200 hover:text-gold-400 flex items-center gap-2 text-sm font-bold"
              >
                <LogIn className="h-4 w-4" /> PASTOR LOGIN
              </button>
            )}

            <button 
              onClick={() => document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-gold-600 hover:bg-gold-500 text-white px-6 py-2 rounded-full font-bold transition-all transform hover:scale-105 shadow-lg"
            >
              GIVE
            </button>
          </div>

          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-white">
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-slate-900 border-t border-slate-800"
          >
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href} 
                  className="block px-3 py-2 text-slate-200 hover:text-gold-400 font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </a>
              ))}

              {user ? (
                <>
                  {(role === 'admin' || role === 'pastor') && (
                    <a 
                      href="#pastor-dashboard" 
                      onClick={() => setIsOpen(false)}
                      className="block px-3 py-2 text-gold-400 font-bold"
                    >
                      DASHBOARD
                    </a>
                  )}
                  <button 
                    onClick={() => { logout(); setIsOpen(false); }}
                    className="w-full text-left px-3 py-2 text-slate-200 font-bold flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" /> LOGOUT
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => { signIn(); setIsOpen(false); }}
                  className="w-full text-left px-3 py-2 text-slate-200 font-bold flex items-center gap-2"
                >
                  <LogIn className="h-4 w-4" /> PASTOR LOGIN
                </button>
              )}

              <button 
                onClick={() => { document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' }); setIsOpen(false); }}
                className="w-full mt-2 bg-gold-600 text-white px-6 py-3 rounded-lg font-bold"
              >
                GIVE
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  return (
    <section className="relative h-screen flex items-center justify-center divine-gradient overflow-hidden">
      <div className="absolute inset-0 bg-black/40 z-0"></div>
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="inline-block bg-gold-600/20 backdrop-blur-md border border-gold-500/40 px-6 py-3 rounded-2xl mb-8 shadow-2xl"
          >
            <p className="text-gold-400 font-bold tracking-[0.15em] uppercase text-xs md:text-sm mb-1">Watchword for the Year 2026</p>
            <h3 className="text-white text-xl md:text-2xl font-display font-bold tracking-wider italic">
              "MY YEAR OF 10 TIMES BETTER"
            </h3>
          </motion.div>
          <h2 className="text-gold-400 text-lg md:text-xl mb-4 font-medium tracking-[0.3em] uppercase">Welcome to</h2>
          <h1 className="text-3xl md:text-6xl text-white font-bold mb-6 leading-tight">
            THE ARK OF GOD <br />
            <span className="text-gold-500 italic font-serif text-2xl md:text-4xl block mt-6">
              Covenant Salvation and Evangelist Ministry
            </span>
          </h1>
          <p className="text-slate-200 text-lg md:text-xl mb-10 max-w-2xl mx-auto font-light leading-relaxed">
            A sanctuary of salvation, a beacon of hope, and a community dedicated to the Great Commission.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-gold-600 hover:bg-gold-500 text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-xl flex items-center justify-center gap-2 group">
              Join Our Service <ChevronRight className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/30 px-8 py-4 rounded-full font-bold text-lg transition-all">
              Learn More
            </button>
          </div>
        </motion.div>
      </div>
      
      <motion.div 
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/50"
      >
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
          <div className="w-1 h-2 bg-gold-400 rounded-full"></div>
        </div>
      </motion.div>
    </section>
  );
};

const DailyDevotional = () => {
  const [devotional, setDevotional] = useState<Devotional | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGemini, setIsGemini] = useState(false);
  const { role, user } = useAuth();

  useEffect(() => {
    const fetchDevotional = async () => {
      const today = new Date().toISOString().split('T')[0];
      const devotionalPath = `devotionals/${today}`;
      try {
        const docRef = doc(db, 'devotionals', today);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setDevotional(docSnap.data() as Devotional);
          setIsGemini(false);
        } else {
          const data = await getDailyDevotional();
          setDevotional(data);
          setIsGemini(true);
        }
      } catch (error) {
        console.error("Error fetching devotional:", error);
        // Fallback to Gemini if it's just a 404 or expected error, 
        // but still log if it's a permission error
        if (error instanceof Error && error.message.includes('permission')) {
          handleFirestoreError(error, OperationType.GET, devotionalPath);
        }
        const data = await getDailyDevotional();
        setDevotional(data);
        setIsGemini(true);
      } finally {
        setLoading(false);
      }
    };

    fetchDevotional();
  }, []);

  const handleSaveDevotional = async () => {
    if (!devotional || !user) return;
    const today = new Date().toISOString().split('T')[0];
    const devotionalPath = `devotionals/${today}`;
    try {
      await setDoc(doc(db, 'devotionals', today), {
        ...devotional,
        date: today,
        authorUid: user.uid
      });
      setIsGemini(false);
      alert("Devotional saved successfully for the church!");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, devotionalPath);
    }
  };

  return (
    <section className="py-20 bg-slate-100">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
          <div className="bg-gold-600 md:w-1/3 p-10 flex flex-col justify-center items-center text-white text-center">
            <BookOpen className="h-12 w-12 mb-4" />
            <h3 className="text-2xl font-bold mb-2">Word of the Day</h3>
            <p className="text-gold-100 text-sm italic">Daily Spiritual Nourishment</p>
          </div>
          <div className="md:w-2/3 p-10 relative">
            <div className="absolute top-4 right-4 flex gap-2 items-center">
              {isGemini && (role === 'admin' || role === 'pastor') && (
                <button 
                  onClick={handleSaveDevotional}
                  className="bg-gold-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1 hover:bg-gold-500 transition-colors"
                >
                  <Save className="h-3 w-3" /> Save to Records
                </button>
              )}
              <span className="bg-gold-100 text-gold-700 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border border-gold-200 shadow-sm">
                2026: 10 Times Better
              </span>
            </div>
            {loading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                <div className="h-20 bg-slate-200 rounded"></div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <blockquote className="text-xl md:text-2xl font-serif italic text-slate-800 mb-4">
                  "{devotional?.verse}"
                </blockquote>
                <p className="text-gold-700 font-bold mb-6">— {devotional?.reference}</p>
                <div className="border-t border-slate-100 pt-6">
                  <p className="text-slate-600 leading-relaxed mb-4">
                    {devotional?.reflection}
                  </p>
                  <p className="text-slate-500 text-sm font-medium italic">
                    Prayer: {devotional?.prayer}
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const Services = () => {
  const services = [
    {
      title: "Sunday Service",
      time: "8:30 AM - 10:30 AM",
      desc: "A powerful time of praise, worship, and the undiluted Word of God.",
      icon: <Church className="h-8 w-8" />
    },
    {
      title: "Faith Clinic & Prayer Meeting",
      time: "Wednesdays, 5:30 PM - 7:30 PM",
      desc: "Deep dive into the scriptures and intensive prayer sessions for spiritual growth.",
      icon: <Flame className="h-8 w-8" />
    },
    {
      title: "Interdenominational Prayers & Counselling",
      time: "Thursdays, 8:00 AM",
      desc: "A dedicated time for spiritual guidance, counselling, and intercessory prayers.",
      icon: <Users className="h-8 w-8" />
    },
    {
      title: "Parent Pray for Children",
      time: "3rd Saturday of Every Month, 4:00 PM - 6:00 PM",
      desc: "A special monthly gathering for parents to intercede for the destiny and future of their children.",
      icon: <Heart className="h-8 w-8" />
    }
  ];

  return (
    <section id="services" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-gold-600 font-bold tracking-widest uppercase mb-2">Join Us</h2>
          <h3 className="text-4xl md:text-5xl font-bold text-slate-900">Service Times</h3>
          <div className="w-20 h-1 bg-gold-500 mx-auto mt-6"></div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ y: -10 }}
              className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-2xl transition-all"
            >
              <div className="bg-gold-100 text-gold-700 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
                {service.icon}
              </div>
              <h4 className="text-2xl font-bold text-slate-900 mb-2">{service.title}</h4>
              <div className="flex items-center text-gold-600 font-bold mb-4 gap-2">
                <Clock className="h-4 w-4" />
                <span>{service.time}</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                {service.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Events = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const eventsPath = 'events';
    const q = query(collection(db, eventsPath), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedEvents = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event));
      
      if (fetchedEvents.length === 0) {
        // Fallback to hardcoded events if Firestore is empty
        const hardcodedEvents: Event[] = [
          { title: "Widows Outreach", date: "May 3, 2026", desc: "Restoring hope and smile. Supporting widows in need with food, clothing, and essential items (1 Tim. 5:3).", status: "Upcoming" },
          { title: "Easter Convention 2026", date: "April 10 - 12, 2026", desc: "A 3-day spiritual encounter themed 'The Power of Resurrection'.", status: "Upcoming" },
          { title: "Mother's Day Special", date: "May 10, 2026", desc: "Celebrating the virtuous women in our ministry with a special banquet.", status: "Upcoming" },
          { title: "Youth Empowerment Summit", date: "June 15 - 17, 2026", desc: "Equipping the next generation for leadership and spiritual excellence.", status: "Upcoming" },
          { title: "Annual Convention 2026", date: "August 15 - 20, 2026", desc: "Our biggest gathering of the year. A time of divine visitation.", status: "Upcoming" },
          { title: "New Year Thanksgiving", date: "January 1, 2026", desc: "Starting the year with gratitude and prophetic declarations.", status: "Past" },
          { title: "Couples' Retreat", date: "February 14, 2026", desc: "Strengthening marriages through the Word and fellowship.", status: "Past" },
          { title: "Spring Revival", date: "March 20 - 22, 2026", desc: "A refreshing time in God's presence with guest ministers.", status: "Past" }
        ];
        setEvents(hardcodedEvents);
      } else {
        setEvents(fetchedEvents);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, eventsPath);
    });
    return unsubscribe;
  }, []);

  const upcomingEvents = events.filter(e => e.status === 'Upcoming');
  const pastEvents = events.filter(e => e.status === 'Past');

  return (
    <section id="events" className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-gold-600 font-bold tracking-widest uppercase mb-2">Calendar 2026</h2>
          <h3 className="text-4xl md:text-5xl font-bold text-slate-900">Events & Programs</h3>
          <div className="w-20 h-1 bg-gold-500 mx-auto mt-6"></div>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Upcoming Events */}
          <div>
            <h4 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
              <Calendar className="text-gold-600" /> Upcoming Events
            </h4>
            <div className="space-y-6">
              {upcomingEvents.length === 0 ? (
                <p className="text-slate-500 italic">No upcoming events scheduled.</p>
              ) : (
                upcomingEvents.map((event, idx) => (
                  <motion.div 
                    key={event.id || idx}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-gold-500 hover:shadow-md transition-shadow"
                  >
                    <span className="text-gold-600 font-bold text-sm uppercase tracking-wider">{event.date}</span>
                    <h5 className="text-xl font-bold text-slate-900 mt-1 mb-2">{event.title}</h5>
                    <p className="text-slate-600">{event.desc}</p>
                  </motion.div>
                ))
              )}
            </div>
          </div>

          {/* Past Events */}
          <div>
            <h4 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
              <Clock className="text-slate-400" /> Past Highlights
            </h4>
            <div className="space-y-6">
              {pastEvents.length === 0 ? (
                <p className="text-slate-500 italic">No past events recorded.</p>
              ) : (
                pastEvents.map((event, idx) => (
                  <motion.div 
                    key={event.id || idx}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-slate-100/50 p-6 rounded-2xl border border-slate-200 opacity-80 grayscale-[0.5] hover:grayscale-0 transition-all"
                  >
                    <span className="text-slate-500 font-bold text-sm uppercase tracking-wider">{event.date}</span>
                    <h5 className="text-xl font-bold text-slate-700 mt-1 mb-2">{event.title}</h5>
                    <p className="text-slate-600">{event.desc}</p>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Ministries = () => {
  const ministries = [
    { name: "Youth Ministry", img: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=800" },
    { name: "Women of Grace", img: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&q=80&w=800" },
    { name: "Men of Valor", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800" },
    { name: "Children's Ark", img: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800" },
  ];

  return (
    <section id="ministries" className="py-24 bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h2 className="text-gold-500 font-bold tracking-widest uppercase mb-2">Our Community</h2>
            <h3 className="text-4xl md:text-5xl font-bold">Vibrant Ministries</h3>
          </div>
          <button className="text-gold-400 font-bold flex items-center gap-2 hover:text-gold-300 transition-colors">
            View All Ministries <ChevronRight />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ministries.map((m, idx) => (
            <div key={idx} className="group relative h-80 rounded-2xl overflow-hidden cursor-pointer">
              <img 
                src={m.img} 
                alt={m.name} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent"></div>
              <div className="absolute bottom-6 left-6">
                <h4 className="text-xl font-bold text-white">{m.name}</h4>
                <p className="text-gold-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">Join this ministry</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const PastorProfile = () => {
  return (
    <section id="pastor" className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-[3rem] overflow-hidden shadow-2xl border border-slate-100">
          <div className="flex flex-col lg:flex-row">
            <div className="lg:w-1/2 relative h-[500px] lg:h-auto">
              <img 
                src="https://i.imgur.com/uFrvLgW.png" 
                alt="Pastor Blessing Oloyede" 
                className="absolute inset-0 w-full h-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-900/40 to-transparent lg:hidden"></div>
            </div>
            <div className="lg:w-1/2 p-12 lg:p-20 flex flex-col justify-center">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-gold-600 font-bold tracking-widest uppercase mb-2">Our Leadership</h2>
                <h3 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">Meet Our Pastor</h3>
                <div className="w-20 h-1 bg-gold-500 mb-8 rounded-full"></div>
                
                <h4 className="text-3xl font-display font-bold text-slate-800 mb-4 tracking-tight">Pastor BLESSING OLOYEDE</h4>
                <p className="text-slate-600 leading-relaxed mb-8 text-lg">
                  A visionary leader called by God to bring salvation, healing, and deliverance to this generation. Pastor Blessing Oloyede is a man of deep prayer and spiritual insight, dedicated to the undiluted Word of God and the manifestation of the Holy Spirit's power.
                </p>
                
                <div className="space-y-6">
                  <p className="text-slate-600 italic border-l-4 border-gold-500 pl-4 py-2 bg-slate-50 rounded-r-xl">
                    "My mission is to see souls liberated and established in their divine destiny through the power of the Covenant."
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-6 pt-4">
                    <div className="flex items-center gap-4 group">
                      <div className="bg-gold-100 p-4 rounded-2xl text-gold-700 group-hover:bg-gold-600 group-hover:text-white transition-all duration-300">
                        <Phone className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Direct Line</p>
                        <p className="font-bold text-slate-900 text-lg">+234 810 620 7777</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Contact = () => {
  return (
    <section id="contact" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16">
          <div>
            <h2 className="text-gold-600 font-bold tracking-widest uppercase mb-2">Get In Touch</h2>
            <h3 className="text-4xl font-bold text-slate-900 mb-8">We'd Love to Hear <br /> From You</h3>
            
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="bg-gold-100 p-3 rounded-xl text-gold-700">
                  <MapPin className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Our Location</h4>
                  <p className="text-slate-600">No.8, Akinoye Street, Off Pab Bus-Stop <br />Ikotun Idimu Road, Ikotun Lagos</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="bg-gold-100 p-3 rounded-xl text-gold-700">
                  <Phone className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Phone Numbers</h4>
                  <p className="text-slate-600">08188116364, 08028535401</p>
                  <p className="text-gold-600 font-bold mt-1">Direct: +234 810 620 7777</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="bg-gold-100 p-3 rounded-xl text-gold-700">
                  <Mail className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Email Address</h4>
                  <p className="text-slate-600">agcsem22@gmail.com</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-8 md:p-12 rounded-3xl border border-slate-100">
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
                  <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-gold-500 outline-none transition-all" placeholder="John Doe" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                  <input type="email" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-gold-500 outline-none transition-all" placeholder="john@example.com" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Subject</label>
                <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-gold-500 outline-none transition-all" placeholder="Prayer Request" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Message</label>
                <textarea rows={4} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-gold-500 outline-none transition-all" placeholder="How can we pray for you?"></textarea>
              </div>
              <button className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-all shadow-lg">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer id="footer" className="bg-slate-950 text-slate-400 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex flex-col gap-1.5">
                <span className="font-display text-white text-xl font-bold tracking-tighter">
                  THE ARK <span className="text-gold-500">OF GOD</span>
                </span>
                <span className="text-[10px] text-gold-400 font-sans tracking-widest uppercase font-bold leading-relaxed">
                  Covenant Salvation & Evangelist Ministry
                </span>
              </div>
            </div>
            <p className="max-w-md mb-8 leading-relaxed">
              The Ark of God Covenant Salvation and Evangelist Ministry is dedicated to spreading the Gospel of Jesus Christ to all nations.
              <span className="text-gold-500 font-bold italic block mt-4 px-4 py-2 bg-gold-500/10 border-l-2 border-gold-500 rounded-r-lg">
                2026: My Year of 10 Times Better.
              </span>
            </p>
            <div className="text-sm space-y-2">
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-gold-500" /> 08188116364, 08028535401</p>
              <p className="flex items-center gap-2 font-bold text-gold-400"><Phone className="h-4 w-4" /> Direct: +234 810 620 7777</p>
            </div>
            <div className="flex gap-4">
              {/* Social icons could go here */}
            </div>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-sm">Quick Links</h4>
            <ul className="space-y-4">
              <li><a href="#" className="hover:text-gold-400 transition-colors">About Us</a></li>
              <li><a href="#events" className="hover:text-gold-400 transition-colors">Events</a></li>
              <li><a href="#ministries" className="hover:text-gold-400 transition-colors">Ministries</a></li>
              <li><a href="#" className="hover:text-gold-400 transition-colors">Giving</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-sm">Giving</h4>
            <p className="text-sm mb-4">Support our ministry and outreach programs.</p>
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
              <p className="text-xs text-slate-500 uppercase font-bold mb-1">UBA Account</p>
              <p className="text-white font-bold tracking-wider">1025939667</p>
              <p className="text-[10px] text-gold-500 mt-1 uppercase font-bold">Ark of God Covenant Salvation & Evangelist Ministry</p>
            </div>
          </div>
        </div>
        
        <div className="border-t border-slate-900 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
          <p>© 2026 The Ark of God Covenant Salvation and Evangelist Ministry. All rights reserved.</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-white">Privacy Policy</a>
            <a href="#" className="hover:text-white">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

const MemberRegistration = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    prayerRequest: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const regsPath = 'registrations';
    try {
      await addDoc(collection(db, regsPath), {
        ...formData,
        createdAt: new Date().toISOString()
      });
      setIsSubmitted(true);
      setFormData({ fullName: '', email: '', phone: '', address: '', prayerRequest: '' });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, regsPath);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="register" className="py-24 bg-white text-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-gold-600 font-bold tracking-widest uppercase mb-2">Join Our Family</h2>
          <h3 className="text-4xl font-bold text-slate-900">New Member Registration</h3>
          <div className="w-24 h-1 bg-gold-500 mx-auto mt-6 rounded-full"></div>
          <p className="mt-6 text-slate-600 max-w-2xl mx-auto">
            We are excited to have you join our ministry. Please fill out the form below to register as a new member and let us know how we can support you.
          </p>
        </div>

        {isSubmitted ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-green-50 border border-green-100 p-12 rounded-3xl text-center"
          >
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="text-white w-10 h-10" />
            </div>
            <h4 className="text-2xl font-bold text-green-900 mb-2">Registration Successful!</h4>
            <p className="text-green-700">Thank you for joining us. We will be in touch with you shortly.</p>
            <button 
              onClick={() => setIsSubmitted(false)}
              className="mt-8 text-green-600 font-bold hover:text-green-700 underline"
            >
              Register another member
            </button>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-slate-50 p-8 md:p-12 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50">
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Full Name *</label>
                <input 
                  type="text" 
                  required
                  value={formData.fullName}
                  onChange={e => setFormData({...formData, fullName: e.target.value})}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-gold-500 transition-colors" 
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Email Address *</label>
                <input 
                  type="email" 
                  required
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-gold-500 transition-colors" 
                  placeholder="john@example.com"
                />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Phone Number *</label>
                <input 
                  type="tel" 
                  required
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-gold-500 transition-colors" 
                  placeholder="+234..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Physical Address</label>
                <input 
                  type="text" 
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-gold-500 transition-colors" 
                  placeholder="Street, City, State"
                />
              </div>
            </div>
            <div className="mb-8">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Prayer Request / Message</label>
              <textarea 
                value={formData.prayerRequest}
                onChange={e => setFormData({...formData, prayerRequest: e.target.value})}
                rows={4}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-gold-500 transition-colors"
                placeholder="How can we pray for you?"
              ></textarea>
            </div>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-gold-600 hover:bg-gold-500 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? "Submitting..." : "Register Now"}
              <ArrowRight size={20} />
            </button>
          </form>
        )}
      </div>
    </section>
  );
};

const PastorDashboard = () => {
  const { role } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [newEvent, setNewEvent] = useState<Event>({ title: '', date: '', desc: '', status: 'Upcoming' });
  const [activeTab, setActiveTab] = useState<'events' | 'registrations'>('events');

  useEffect(() => {
    if (role !== 'admin' && role !== 'pastor') return;
    
    // Subscribe to events
    const eventsPath = 'events';
    const qEvents = query(collection(db, eventsPath), orderBy('createdAt', 'desc'));
    const unsubscribeEvents = onSnapshot(qEvents, (snapshot) => {
      setEvents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, eventsPath);
    });
 
    // Subscribe to registrations
    const regsPath = 'registrations';
    const qRegs = query(collection(db, regsPath), orderBy('createdAt', 'desc'));
    const unsubscribeRegs = onSnapshot(qRegs, (snapshot) => {
      setRegistrations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Registration)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, regsPath);
    });
 
    return () => {
      unsubscribeEvents();
      unsubscribeRegs();
    };
  }, [role]);
 
  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const eventsPath = 'events';
    try {
      await addDoc(collection(db, eventsPath), {
        ...newEvent,
        createdAt: new Date().toISOString()
      });
      setNewEvent({ title: '', date: '', desc: '', status: 'Upcoming' });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, eventsPath);
    }
  };
 
  const handleDeleteEvent = async (id: string) => {
    const eventPath = `events/${id}`;
    try {
      await deleteDoc(doc(db, 'events', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, eventPath);
    }
  };
 
  const handleDeleteRegistration = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this registration?")) return;
    const regPath = `registrations/${id}`;
    try {
      await deleteDoc(doc(db, 'registrations', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, regPath);
    }
  };

  if (role !== 'admin' && role !== 'pastor') return null;

  return (
    <section id="pastor-dashboard" className="py-24 bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="text-gold-500 font-bold tracking-widest uppercase mb-2">Administration</h2>
            <h3 className="text-4xl font-bold">Pastor Dashboard</h3>
          </div>
          <div className="flex bg-slate-800 p-1 rounded-2xl border border-slate-700">
            <button 
              onClick={() => setActiveTab('events')}
              className={`px-6 py-2 rounded-xl font-bold transition-all ${activeTab === 'events' ? 'bg-gold-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Events
            </button>
            <button 
              onClick={() => setActiveTab('registrations')}
              className={`px-6 py-2 rounded-xl font-bold transition-all ${activeTab === 'registrations' ? 'bg-gold-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Registrations ({registrations.length})
            </button>
          </div>
        </div>

        {activeTab === 'events' ? (
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-1">
              <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700">
                <h4 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Plus className="text-gold-500" /> Add New Event
                </h4>
                <form onSubmit={handleAddEvent} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Title</label>
                    <input 
                      type="text" 
                      required
                      value={newEvent.title}
                      onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 outline-none focus:border-gold-500" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Date</label>
                    <input 
                      type="text" 
                      required
                      value={newEvent.date}
                      onChange={e => setNewEvent({...newEvent, date: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 outline-none focus:border-gold-500" 
                      placeholder="e.g. April 15, 2026"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Status</label>
                    <select 
                      value={newEvent.status}
                      onChange={e => setNewEvent({...newEvent, status: e.target.value as 'Upcoming' | 'Past'})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 outline-none focus:border-gold-500"
                    >
                      <option value="Upcoming">Upcoming</option>
                      <option value="Past">Past</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Description</label>
                    <textarea 
                      required
                      value={newEvent.desc}
                      onChange={e => setNewEvent({...newEvent, desc: e.target.value})}
                      rows={3}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 outline-none focus:border-gold-500"
                    ></textarea>
                  </div>
                  <button type="submit" className="w-full bg-gold-600 hover:bg-gold-500 text-white font-bold py-3 rounded-xl transition-all">
                    Create Event
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700">
                <h4 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Calendar className="text-gold-500" /> Manage Events
                </h4>
                <div className="space-y-4">
                  {events.length === 0 ? (
                    <p className="text-slate-500 italic">No events found in database.</p>
                  ) : (
                    events.map(event => (
                      <div key={event.id} className="flex justify-between items-center p-4 bg-slate-900 rounded-2xl border border-slate-700">
                        <div>
                          <h5 className="font-bold">{event.title}</h5>
                          <p className="text-xs text-slate-400">{event.date} • {event.status}</p>
                        </div>
                        <button 
                          onClick={() => event.id && handleDeleteEvent(event.id)}
                          className="text-red-400 hover:text-red-300 p-2"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700">
            <h4 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Users className="text-gold-500" /> New Member Registrations
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase">Name</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase">Contact</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase">Address</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase">Prayer Request</th>
                    <th className="py-4 px-4 text-xs font-bold text-slate-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500 italic">No registrations yet.</td>
                    </tr>
                  ) : (
                    registrations.map(reg => (
                      <tr key={reg.id} className="border-b border-slate-700/50 hover:bg-slate-900/50 transition-colors">
                        <td className="py-4 px-4 font-bold">{reg.fullName}</td>
                        <td className="py-4 px-4">
                          <div className="text-sm">{reg.email}</div>
                          <div className="text-xs text-slate-400">{reg.phone}</div>
                        </td>
                        <td className="py-4 px-4 text-sm text-slate-300">{reg.address || '-'}</td>
                        <td className="py-4 px-4 text-sm text-slate-300 max-w-xs truncate">{reg.prayerRequest || '-'}</td>
                        <td className="py-4 px-4">
                          <button 
                            onClick={() => reg.id && handleDeleteRegistration(reg.id)}
                            className="text-red-400 hover:text-red-300 p-2"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-slate-50 selection:bg-gold-200 selection:text-gold-900">
        <Navbar />
        <main>
          <Hero />
          <div className="bg-gold-600 py-4 overflow-hidden relative">
            <motion.div 
              animate={{ x: ["100%", "-100%"] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="whitespace-nowrap flex gap-12 items-center"
            >
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-white font-display font-bold text-lg tracking-widest uppercase flex items-center gap-4">
                  <Anchor className="h-5 w-5" /> 2026: MY YEAR OF 10 TIMES BETTER <Anchor className="h-5 w-5" />
                </span>
              ))}
            </motion.div>
          </div>
          <DailyDevotional />
          <Services />
          <Events />
          <PastorDashboard />
          <Ministries />
          <PastorProfile />
          <MemberRegistration />
          <Contact />
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
}
