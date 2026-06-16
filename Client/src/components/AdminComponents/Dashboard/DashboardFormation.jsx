import React, { useEffect, useState, useRef } from "react";
import "./DashboardFormation.scss";

const placeholderAvatar = "/images/index.jpg";

const DashboardFormation = () => {
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await fetch("http://localhost:5000/api/formations/alladmin");
        const data = await res.json();
        // Ensure array
        const list = Array.isArray(data) ? data : (data.data || []);

        const formatted = list.map((f) => {
          const cover = f.coverImage || placeholderAvatar;
          const instructor = (f.InstructorId && (f.InstructorId.name || (f.InstructorId.lastName && f.InstructorId.name ? `${f.InstructorId.lastName} ${f.InstructorId.name}` : f.InstructorId.name))) || f.instructor || "Unknown";
          const members = (f.enrolledSeats || []).slice(0, 3).map((s) => {
            // enrolledSeats might be { userId: { profilePicture, name... } } or simple ids
            if (s && s.userId && typeof s.userId === 'object') {
              return {
                avatar: s.userId.profilePicture || placeholderAvatar,
                name: `${s.userId.name || ''} ${s.userId.lastName || ''}`.trim(),
              };
            }
            return { avatar: placeholderAvatar, name: "Learner" };
          });

          const enrolledCount = Array.isArray(f.enrolledSeats) ? f.enrolledSeats.length : 0;
          const maxSeats = f.maxSeats || 20;
          const completion = Math.min(100, Math.round((enrolledCount / (maxSeats || 1)) * 100));

          return {
            id: f._id,
            company: f.title,
            logo: cover,
            members,
            Instructor: instructor,
            completion,
          };
        });

        if (mounted) setFormations(formatted);
      } catch (err) {
        console.error("Failed to load formations for dashboard:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
      // Subscribe to server-sent events with reconnect/backoff
      const evtRef = { source: null };
      const retryRef = { count: 0, timeoutId: null };

      const connect = () => {
        if (!mounted) return;
        const src = new EventSource("http://localhost:5000/api/formations/stream");
        evtRef.source = src;

        src.addEventListener('formationUpdate', (e) => {
          try {
            const updated = JSON.parse(e.data);
            setFormations((prev) => {
              const found = prev.findIndex(p => String(p.id || p._id) === String(updated._id));
              const formatted = {
                id: updated._id,
                company: updated.title,
                logo: updated.coverImage || '/images/index.jpg',
                members: (updated.enrolledSeats || []).slice(0,3).map(s => ({ avatar: (s.userId && s.userId.profilePicture) || '/images/index.jpg', name: (s.userId && ((s.userId.name || '') + ' ' + (s.userId.lastName || ''))) || 'Learner' })),
                Instructor: (updated.InstructorId && (updated.InstructorId.name || 'Unknown')),
                completion: updated.completion || 0,
              };
              if (found === -1) return [formatted, ...prev];
              const copy = [...prev];
              copy[found] = { ...copy[found], ...formatted };
              return copy;
            });
          } catch (err) {
            console.error('Invalid SSE data', err);
          }
        });

        src.onopen = () => {
          retryRef.count = 0;
          console.info('SSE connected');
        };

        src.onerror = (err) => {
          console.warn('SSE error, will retry', err);
          try { src.close(); } catch (e) {}
          if (!mounted) return;
          // exponential backoff
          retryRef.count = Math.min(8, retryRef.count + 1);
          const delay = Math.min(30000, 500 * Math.pow(2, retryRef.count));
          if (retryRef.timeoutId) clearTimeout(retryRef.timeoutId);
          retryRef.timeoutId = setTimeout(() => connect(), delay);
        };
      };

      connect();

      return () => {
        mounted = false;
        if (evtRef.source) try { evtRef.source.close(); } catch(e) {}
        if (retryRef.timeoutId) clearTimeout(retryRef.timeoutId);
      };
  }, []);

  return (
    <div className="DashboardFormation-projects">
      <div className="DashboardFormation-header">
        <h2>Formations</h2>
      </div>
      <div className="DashboardFormation-table">
        <div className="DashboardFormation-tableHeader">
          <span>Companies</span>
          <span>Members</span>
          <span>Instructor</span>
          <span>Completion</span>
        </div>
        {loading ? (
          <div style={{ padding: 20 }}>Loading formations...</div>
        ) : (
          formations.map((project) => (
            <div key={project.id} className="DashboardFormation-row">
              <div className="DashboardFormation-company">
                <img src={project.logo} alt="" />
                <span>{project.company}</span>
              </div>
              <div className="DashboardFormation-members">
                {project.members.length > 0 ? (
                  project.members.map((member, idx) => (
                    <div key={idx} className="DashboardFormation-member">
                      <div className="DashboardFormation-avatarWrapper">
                        <img src={member.avatar} alt="member" />
                        <div className="DashboardFormation-tooltip">{member.name}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="DashboardFormation-member">
                    <div className="DashboardFormation-avatarWrapper">
                      <img src={placeholderAvatar} alt="member" />
                      <div className="DashboardFormation-tooltip">No members</div>
                    </div>
                  </div>
                )}
              </div>
              <div className="DashboardFormation-budget">{project.Instructor}</div>
              <div className="DashboardFormation-progress">
                <div className="DashboardFormation-progressBar">
                  <div
                    className="DashboardFormation-progressFill"
                    style={{
                      width: `${project.completion}%`,
                      backgroundColor: project.completion === 100 ? "#4caf50" : "#1e88e5",
                    }}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DashboardFormation;
