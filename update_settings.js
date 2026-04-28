const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'client/src/pages/AdminSettings.tsx');
let content = fs.readFileSync(filePath, 'utf-8');

// Replace the useEffect hook
const oldUseEffect = `  useEffect(() => {
    // Check user role from session
    const sessionCookie = document.cookie
      .split("; ")
      .find((row) => row.startsWith("admin_session="));
    
    if (sessionCookie) {
      try {
        const session = JSON.parse(decodeURIComponent(sessionCookie.split("=")[1]));
        setUserRole(session.role || "user");
        
        // Redirect if not admin
        if (session.role !== "admin") {
          setLocation("/admin/dashboard");
          return;
        }
      } catch (e) {
        console.error("Failed to parse session");
        setLocation("/admin/login");
        return;
      }
    } else {
      setLocation("/admin/login");
      return;
    }
    
    setIsChecking(false);

    if (activeTab === "staff") {
      fetchStaff();
    }
  }, [activeTab, setLocation]);`;

const newUseEffect = `  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch("/api/admin/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          setUserRole(data.role || "user");
          if (data.role !== "admin") {
            setLocation("/admin/dashboard");
            return;
          }
        } else {
          setLocation("/admin/login");
          return;
        }
      } catch (error) {
        console.error("Failed to fetch session:", error);
        setLocation("/admin/login");
        return;
      } finally {
        setIsChecking(false);
      }
    };

    fetchSession();
    if (activeTab === "staff") {
      fetchStaff();
    }
  }, [activeTab, setLocation]);`;

content = content.replace(oldUseEffect, newUseEffect);
fs.writeFileSync(filePath, content, 'utf-8');
console.log('Updated AdminSettings.tsx');
