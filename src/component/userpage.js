// UserPage.jsx
import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import { FaEye, FaEyeSlash, FaCamera, FaTimes,FaUserCircle  } from 'react-icons/fa';

function UserPage() {
  const { country } = useParams();
  const dailyRewards = [5, 10, 15, 20, 25, 30, 40];
  const ONE_DAY = 24 * 60 * 60 * 1000;

  const [user, setUser] = useState(null);
  const [points, setPoints] = useState(0);
  const [candies, setCandies] = useState(0);
  const [tokens, setTokens] = useState(0);
  const [rewardData, setRewardData] = useState(null);
  const [nextRewardTime, setNextRewardTime] = useState(null);
  const [countdown, setCountdown] = useState("");
  console.log("tiem",countdown)
  const [isRewardAvailable, setIsRewardAvailable] = useState(false);
const qrRef = useRef();

 const [products, setProducts] = useState([]);

const [accountType, setAccountType] = useState("");
const [bankName, setBankName] = useState("");
const [accountTitle, setAccountTitle] = useState("");
const [accountNumber, setAccountNumber] = useState("");
const [withdrawPoints, setWithdrawPoints] = useState(0);

const [pointsHistory, setPointsHistory] = useState([]);
const [showPointsHistory, setShowPointsHistory] = useState(false);
const [name, setName] = useState("");
const [email, setEmail] = useState("");
const [phone, setPhone] = useState("");
const [password, setPassword] = useState("");
const [popupMessage, setPopupMessage] = useState(null);
const [showEditModal, setShowEditModal] = useState(false);
const [showEditModalimg, setShowEditModalimg] = useState(false);
const [profileImage, setProfileImage] = useState(null);
const [claimedLinks, setClaimedLinks] = useState({});
const [socialLinks, setSocialLinks] = useState([]);
const [isUpdating, setIsUpdating] = useState(false);

const [unclaimedLinks, setUnclaimedLinks] = useState([]);



  const [show, setShow] = useState(false);



  const [selectedTab, setSelectedTab] = useState("tasks"); // 'tasks' or 'redeem'
  const [selectedScreenshot, setSelectedScreenshot] = useState(null);
  

  // ---------- Fetch Social Links ----------
useEffect(() => {
  const fetchSocialLinks = async () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      if (!storedUser?.email) return;

      const email = storedUser.email;
      const res = await fetch(
        `https://test.shahryarinfo.com/api/social-links?email=${encodeURIComponent(email)}`
      );
      const data = await res.json();

      if (data.success) {
        // ✅ Sort both arrays
        const unclaimedSorted = [...(data.unclaimed_links || [])].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        const claimedSorted = [...(data.claimed_links || [])].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );

        setUnclaimedLinks(unclaimedSorted);
        setClaimedLinks(claimedSorted);
      } else {
        console.error("Unexpected API response:", data);
      }
    } catch (err) {
      console.error("Error fetching social links:", err);
    }
  };

  fetchSocialLinks();
}, []);


 useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("https://test.shahryarinfo.com/api/all-products");
        const data = await res.json();

        if (data.success) {
          const sortedProducts = [...data.products].sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
          );
          setProducts(sortedProducts);
        } else {
          console.error("Unexpected API response:", data);
        }
      } catch (err) {
        console.error("Error fetching products:", err);
      }
    };

    fetchProducts();
  }, []);






  
useEffect(() => {
  if (!nextRewardTime) return;

  const interval = setInterval(() => {
    const diff = nextRewardTime - Date.now();
    if (diff <= 0) {
      setCountdown("Reward available! 🎁");
      setIsRewardAvailable(true);
      clearInterval(interval);
      return;
    }

    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    setCountdown(`${hours}h ${minutes}m ${seconds}s`);
    setIsRewardAvailable(false);
  }, 1000);

  return () => clearInterval(interval);
}, [nextRewardTime]);



  
  // ---------- Backend Points ----------
  const addPointsToUser = async (pointsToAdd) => {
    try {
      const userData = JSON.parse(localStorage.getItem("user"));
      if (!userData?.email) return;

      const response = await fetch(
        "https://test.shahryarinfo.com/api/add-points",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: userData.email, points: pointsToAdd }),
        }
      );
      const data = await response.json();
      if (response.ok && data.success) {
        setPoints((prev) => prev + pointsToAdd);
      }
    } catch (error) {
      console.error("Error adding bonus points:", error);
    }
  };

  // ---------- Social Link Click ----------
const handleSocialClick = async (url, key, rewardPoints) => {
  if (!user?.email) return;

  try {
    // 🔹 Backend check & claim in one go
    const res = await fetch("https://test.shahryarinfo.com/api/add-points", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user.email,
        points: rewardPoints,
        reason: "social_click",
        link_key: key,
        link_url: url,
      }),
    });

    const data = await res.json();
    console.log("API Response:", data);

    if (res.ok && data.success) {
      // ✅ update points from backend
      setPoints(data.total_points);

      // ✅ mark claimed links
      setClaimedLinks((prev) => ({
        ...prev,
        [key]: true, // mark this link as claimed
      }));

      // ✅ show popup
      setPopupMessage(`🎉 +${rewardPoints} points for visiting ${url}`);

      // ✅ abhi redirect karo
      window.open(url, "_blank");
    } else {
      // agar already claimed hai
      setPopupMessage("⚠️ This reward can’t be claimed!");

      // ✅ force disable this link
      setClaimedLinks((prev) => ({
        ...prev,
        [key]: true,
      }));
    }
  } catch (error) {
    console.error("API Error:", error);
    setPopupMessage("⚠️ Server error, try again later!");
  }

  // popup auto-hide
  setTimeout(() => setPopupMessage(""), 3000);
};






  // ---------- Get Daily Reward ----------
 const getDailyReward = () => {
  const userKey = user?.email || "guest";
  let data =
    JSON.parse(localStorage.getItem(`dailyReward_${userKey}`)) || {
      lastDate: null,
      streak: 0,
      lastClaimTime: null,
    };

  const now = Date.now();

  // If reward claimed within 24h, set nextRewardTime
  if (data.lastClaimTime && now - data.lastClaimTime < ONE_DAY) {
    setNextRewardTime(data.lastClaimTime + ONE_DAY);
    setIsRewardAvailable(false);
    return { ...data, todayReward: null };
  }

  // Check if streak continues
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (data.lastDate === yesterday.toDateString()) {
    data.streak += 1;
    if (data.streak > dailyRewards.length) data.streak = 1;
  } else {
    data.streak = 1;
  }

  const todayReward = dailyRewards[data.streak - 1];
  setIsRewardAvailable(true);

  // Set next reward time to 24h from now (after claiming)
  setNextRewardTime(now + ONE_DAY);

  return { ...data, todayReward };
};

const downloadQR = () => {
  const canvas = qrRef.current.querySelector("canvas");
  if (!canvas) return;

  const pngUrl = canvas.toDataURL("image/png").replace("image/png", "image/octet-stream");
  const downloadLink = document.createElement("a");
  downloadLink.href = pngUrl;
  downloadLink.download = "qr-code.png";
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
};

  // ---------- Claim Reward ----------
 // ---------- Claim Reward ----------
const claimReward = async () => {
  try {
    const res = await fetch("https://test.shahryarinfo.com/api/claim-reward", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: user.email }),
    });

    const data = await res.json();

    if (res.ok && data.success) {
      // ✅ Safely handle new streak (reset handled by backend too)
      const newStreak = data.streak || 1;

      // ✅ Update user points and tokens
      const updatedPoints = data.total_points || data.new_points || points;
      setPoints(updatedPoints);

      const newCandies = Math.floor(updatedPoints / 100);
      const newTokens = Math.floor(newCandies / 10);
      setCandies(newCandies % 10);
      setTokens(newTokens);

      // ✅ Update reward data with new streak
      setRewardData({
        streak: newStreak,
        todayReward: null,
      });

      // ✅ Handle countdown for next reward
      if (data.next_claim_time) {
        setNextRewardTime(new Date(data.next_claim_time).getTime());
        setIsRewardAvailable(false);
      } else {
        // fallback: set next reward after 24 hours
        const nextTime = Date.now() + 24 * 60 * 60 * 1000;
        setNextRewardTime(nextTime);
        setIsRewardAvailable(false);
      }

      // ✅ Popup success
      setPopupMessage(`🎉 +${data.reward || data.points || 0} points claimed!`);
    } else {
      // ❌ Reward claim failed
      setPopupMessage("❌ " + (data.message || "Reward claim failed!"));
    }
  } catch (err) {
    console.error("Reward claim error:", err);
    setPopupMessage("❌ Server error while claiming reward");
  } finally {
    // ✅ Auto-hide popup after 3 seconds
    setTimeout(() => setPopupMessage(""), 3000);
  }
};






  // ---------- Countdown ----------
 useEffect(() => {
  if (!nextRewardTime) return;

  const interval = setInterval(() => {
    const now = Date.now();
    const diff = nextRewardTime - now;

    if (diff <= 0) {
      const rewardInfo = getDailyReward();
      setRewardData(rewardInfo);
      setNextRewardTime(null);
      setCountdown("Reward available! 🎁");
      setIsRewardAvailable(true);
      clearInterval(interval);
      console.log("Time left: 0h 0m 0s"); // ✅ console when reward is ready
      return;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    setCountdown(`${hours}h ${minutes}m ${seconds}s`);
    setIsRewardAvailable(false);

    // ✅ Console the remaining time
    console.log(`Time left: ${hours}h ${minutes}m ${seconds}s`);
  }, 1000);

  return () => clearInterval(interval);
}, [nextRewardTime, points]);


  // ---------- Fetch User ----------
// ---------- Fetch User ----------
useEffect(() => {
  let timer;

  const initUserData = async () => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser?.email) return;

    // --- LocalStorage setup ---
    setUser(storedUser);
    setName(storedUser.name || "");
    setEmail(storedUser.email || "");
    setPhone(storedUser.phone || "");
    setProfileImage(storedUser.profileImage || null);

    const userKey = storedUser.email;
    const storedLinks =
      JSON.parse(localStorage.getItem(`claimedLinks_${userKey}`)) || {};
    setClaimedLinks(storedLinks);

    let storedReward = JSON.parse(localStorage.getItem(`dailyReward_${userKey}`));
    if (storedReward) {
      setRewardData(storedReward);
      if (storedReward.lastClaimTime) {
        const remaining = storedReward.lastClaimTime + ONE_DAY - Date.now();
        if (remaining > 0) {
          setNextRewardTime(storedReward.lastClaimTime + ONE_DAY);
        } else {
          setIsRewardAvailable(true);
        }
      } else {
        setIsRewardAvailable(true);
      }
    }

    // --- Backend fetch ---
    try {
      const res = await fetch(
        `https://test.shahryarinfo.com/api/user-points?email=${encodeURIComponent(
          storedUser.email
        )}`
      );
      const data = await res.json();

     if (data.success && data.user) {
        // Points + Withdrawn
        const backendPoints = parseInt(data.user.points || 0);
        const withdrawPoints = parseInt(data.user.withdrawn_points || 0);

        setPoints(backendPoints);
        setWithdrawPoints(withdrawPoints);
        setPointsHistory(data.points_history);

      // --- FIXED LOGIC: Available points & correct conversion ---
const availablePoints = Math.max(0, backendPoints);
const totalCandies = Math.floor(availablePoints / 100);
const totalTokens = Math.floor(totalCandies / 10);
const remainingCandies = totalCandies;






       

        setCandies(remainingCandies); // 🍬 correct candies
        setTokens(totalTokens);       // 💰 correct tokens

        // Merge user
        setUser((prev) => ({
          ...prev,
          ...data.user,
          referrals: data.referrals || [],
          referrals_count: data.referrals_count || 0,
        }));

        // Profile image handling
        let img = data.user.profile_image || "";
        if (img.startsWith("http")) {
          try {
            const urlObj = new URL(img);
            img = urlObj.pathname;
          } catch (e) {
            console.error("Invalid image URL", e);
          }
        }
        setProfileImage("https://campusfin.com" + img);

        // Reward countdown from backend last_claimed_at
        const lastClaimedAt = data.user.last_claimed_at
          ? new Date(data.user.last_claimed_at).getTime()
          : null;

        if (lastClaimedAt) {
          const remaining = lastClaimedAt + ONE_DAY - Date.now();
          if (remaining > 0) {
            setIsRewardAvailable(false);
            setNextRewardTime(lastClaimedAt + ONE_DAY);

            timer = setInterval(() => {
              const now = Date.now();
              const rem = lastClaimedAt + ONE_DAY - now;

              if (rem > 0) {
                const hours = Math.floor((rem / (1000 * 60 * 60)) % 24);
                const minutes = Math.floor((rem / (1000 * 60)) % 60);
                const seconds = Math.floor((rem / 1000) % 60);
                setCountdown(`${hours}h ${minutes}m ${seconds}s`);
              } else {
                setCountdown(null);
                setIsRewardAvailable(true);
                setNextRewardTime(null);
                clearInterval(timer);
              }
            }, 1000);
          } else {
            setCountdown(null);
            setIsRewardAvailable(true);
            setNextRewardTime(null);
          }
        } else {
          setCountdown(null);
          setIsRewardAvailable(true);
          setNextRewardTime(null);
        }

        // Reward streak
        setRewardData({
          streak: parseInt(data.user.streak_count || 0),
          todayReward: null,
        });
      }
    } catch (err) {
      console.error("Error fetching user points:", err);
    }
  };

  initUserData();

  return () => clearInterval(timer); // cleanup
}, [country]);










  // ---------- Update User (fixed) ----------
const handleUpdateProfile = async () => {
  try {
    setIsUpdating(true);

    const formData = new FormData();
    formData.append("id", user.id); // ✅ important
    formData.append("name", name);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("password", password);

    // ✅ Append account details
    formData.append("account_type", accountType); // Easypaisa / JazzCash / Bank
    if (accountType === "bank") {
      formData.append("bank_name", bankName); // Only if bank selected
    }
    if (accountType) {
      formData.append("account_title", accountTitle);
      formData.append("account_number", accountNumber);
    }

    console.log("profiless", profileImage);

    if (profileImage instanceof File) {
      formData.append("profile_image", profileImage);
    }

    // 🔍 Log everything being sent to API
    console.log("📤 Sending to API /update-user:");
    for (let [key, value] of formData.entries()) {
      console.log(key, value);
    }

    const res = await fetch("https://test.shahryarinfo.com/api/update-user", {
      method: "POST",
      body: formData,
    });

    const rawText = await res.text();
    console.log("📥 Raw response from API:", rawText);

    let data;
    try {
      data = JSON.parse(rawText);
    } catch (err) {
      throw new Error("API did not return valid JSON");
    }
 if (data.success) {
      // ✅ Popup close automatically after success
      setShowEditModalimg(false);
    }

    if (res.ok && data.success) {
      setPopupMessage("✅ Profile updated!");
      setTimeout(() => setPopupMessage(""), 3000);
      setShowEditModal(false);
    } else {
      setPopupMessage("❌ " + (data.message || "An error occurred while updating"));
      setTimeout(() => setPopupMessage(""), 3000);
    }
  } catch (err) {
    console.error("❌ Update error:", err);
    setPopupMessage("❌ An error occurred while updating");
    setTimeout(() => setPopupMessage(""), 3000);
  } finally {
    setIsUpdating(false);
  }
};




  if (!user)
    return (
      <div style={{ textAlign: "center", marginTop: "50px", color: "#000" }}>
        <h2>Please log in to view your profile</h2>
      </div>
    );

  return (
    <div style={{ fontFamily: "Arial, sans-serif", padding: "0px" }}>
      <h1 style={{ textAlign: "center", marginBottom: "40px" }}>
        User Dashboard
      </h1>

    {popupMessage && (
  <div
    style={{
      position: "fixed",
      top: "20px",
      right: "20px",
      backgroundColor: "#000",        
      color: "#fff",                  
      padding: "12px 20px",
      borderRadius: "8px",
      boxShadow: "0 4px 8px rgba(0,0,0,0.3)",
      zIndex: 1000,
      display: "flex",
      alignItems: "center",
      gap: "10px",
    }}
  >
    <p style={{ margin: 0 }}>{popupMessage}</p>
    <button
      onClick={() => setPopupMessage(null)}
      style={{
        background: "transparent",
        border: "none",
        color: "#fff",
        fontSize: "16px",
        cursor: "pointer",
      }}
    >
      ✕
    </button>
  </div>
)}


      <div style={boxStyle}>
       <div style={{ textAlign: "center", marginBottom: "15px" }}>
  <div style={{ position: "relative", display: "inline-block" }}>
    
<img
  src={
    profileImage instanceof File
      ? URL.createObjectURL(profileImage)
      : profileImage || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
  }
  alt="Profile"
  onError={(e) =>
    (e.target.src =
      "https://cdn-icons-png.flaticon.com/512/3135/3135715.png")
  }
  style={{
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "2px solid #000",
  }}
/>





    <button
      style={{
        position: "absolute",
        bottom: "0",
        right: "0",
        backgroundColor: "black",
        color: "white",
        border: "none",
        borderRadius: "50%",
       width: "32px",           // thoda button bhi bada
    height: "32px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "14px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
      }}
      onClick={() => setShowEditModalimg(true)}
    >
    ✏️
    </button>
  </div>
</div>

             <p>
  <strong>Name:</strong> {user.name}
</p>

<p>
  <strong>Email:</strong> {user.email}
</p>

<p>
  <strong>Phone:</strong> {user.phone || "N/A"}
</p>

{/* ✅ Account Details */}
{user.account_type && (
  <>
    <p>
      <strong>Account Type:</strong>{" "}
      {user.account_type === "easypaisa"
        ? "Easypaisa"
        : user.account_type === "jazzcash"
        ? "JazzCash"
        : "Bank"}
    </p>

    {user.account_type === "bank" && (
      <p>
        <strong>Bank Name:</strong> {user.bank_name || "N/A"}
      </p>
    )}

    <p>
      <strong>Account Title:</strong> {user.account_title || "N/A"}
    </p>

    <p>
      <strong>Account Number:</strong> {user.account_number || "N/A"}
    </p>
  </>
)}

        <button style={btnStyle} onClick={() => setShowEditModal(true)}>
        ✏️
        </button>
            {/* ✅ Team / Referrals Section */}
{user && (
  <div
    style={{
      marginTop: "30px",
      padding: "15px",
      border: "1px solid #ccc",
      borderRadius: "10px",
      background: "#fafafa",
    }}
  >
    <h3 style={{ marginBottom: "15px", textAlign: "center" }}>
      👥 Your Team ({user.referrals_count || 0})
    </h3>

    {user.referrals && user.referrals.length > 0 ? (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        {user.referrals.map((ref) => (
          <div
            key={ref.id}
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px",
              borderRadius: "8px",
              background: "#fff",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <div style={{ flex: "1 1 200px" }}>
              <p style={{ margin: "0", fontWeight: "bold" }}>{ref.name}</p>
              <p style={{ margin: "0", fontSize: "14px", color: "#555" }}>
                📧 {ref.email}
              </p>
              <p style={{ margin: "0", fontSize: "14px", color: "#555" }}>
                📞 {ref.phone}
              </p>
            </div>
            <div
              style={{
                fontSize: "12px",
                color: "#666",
                textAlign: "right",
              }}
            >
              <p style={{ margin: "0" }}>Joined: {ref.created_at}</p>
              <p style={{ margin: "0" }}>Code: {ref.referral_code}</p>
              <p style={{ margin: "0" }}>Points: {ref.points}</p>
            </div>
          </div>
        ))}
      </div>
    ) : (
      <p style={{ textAlign: "center", color: "#666" }}>
        🙁 There are no team members yet.
      </p>
    )}
  </div>
)}
      </div>

   

{showEditModal && (
  <div
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      backgroundColor: "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "10px", // adds some spacing on small screens
      zIndex: 1000
    }}
  >
    <div
      style={{
        background: "#fff",
        borderRadius: "10px",
        padding: "20px",
        width: "100%",
        maxWidth: "400px", // limits width on bigger screens
        position: "relative",
        boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
      }}
    >
  

      {/* Close Icon */}
      <FaTimes
        onClick={() => setShowEditModal(false)}
        style={{
          position: "absolute",
          top: "10px",
          right: "10px",
          cursor: "pointer",
          fontSize: "20px",
          color: "#555",
        }}
      />

      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Update Profile</h2>

<form
  onSubmit={handleUpdateProfile}
  style={{ display: "flex", flexDirection: "column", gap: "15px" }}
>
  {/* Name */}
  <input
    type="text"
    placeholder="Enter new name"
    value={name}
    onChange={(e) => setName(e.target.value)}
    style={{ padding: "10px", fontSize: "16px", width: "100%", boxSizing: "border-box" }}
    required
  />

  {/* Email (readonly) */}
  <input
    type="email"
    value={email}
    readOnly
    style={{
      padding: "10px",
      fontSize: "16px",
      width: "100%",
      boxSizing: "border-box",
      background: "#f0f0f0",
    }}
  />

  {/* Phone */}
  <input
    type="text"
    placeholder="Enter new phone"
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    style={{ padding: "10px", fontSize: "16px", width: "100%", boxSizing: "border-box" }}
  />

  {/* Password with toggle */}
  <div style={{ position: "relative" }}>
    <input
      type={show ? "text" : "password"}
      placeholder="Enter new password"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      style={{ padding: "10px", fontSize: "16px", width: "100%", boxSizing: "border-box" }}
    />
    <span
      style={{
        position: "absolute",
        right: "10px",
        top: "50%",
        transform: "translateY(-50%)",
        cursor: "pointer",
        color: "#555",
      }}
      onClick={() => setShow(!show)}
    >
      {show ? <FaEye /> : <FaEyeSlash />}
    </span>
  </div>
 {/* Account Information Section */}
        <label >
          💳 Account Information
        </label>
  {/* Account Type */}
  <select
    value={accountType}
    onChange={(e) => setAccountType(e.target.value)}
    style={{ padding: "10px", fontSize: "16px" }}
  >
    <option value="">-- Select Account Type --</option>
    <option value="easypaisa">Easypaisa</option>
    <option value="jazzcash">JazzCash</option>
    <option value="bank">Bank</option>
  </select>

  {/* Bank Name (as input) */}
  {accountType === "bank" && (
    <input
      type="text"
      placeholder="Enter Bank Name"
      value={bankName}
      onChange={(e) => setBankName(e.target.value)}
      style={{ padding: "10px", fontSize: "16px" }}
    />
  )}

  {/* Account Title */}
  {accountType && (
    <input
      type="text"
      placeholder="Enter Account Title"
      value={accountTitle}
      onChange={(e) => setAccountTitle(e.target.value)}
      style={{ padding: "10px", fontSize: "16px" }}
    />
  )}

  {/* Account Number */}
  {accountType && (
    <input
      type="text"
      placeholder="Enter Account Number"
      value={accountNumber}
      onChange={(e) => setAccountNumber(e.target.value)}
      style={{ padding: "10px", fontSize: "16px" }}
    />
  )}

  <button onClick={handleUpdateProfile} disabled={isUpdating}>
    {isUpdating ? "Updating..." : "Update Profile"}
  </button>
</form>


    </div>
  </div>
)}


 {showEditModalimg && (
  <div style={modalOverlay}>
    <div style={{ ...modalContent, position: "relative" }}>

      {/* Close Icon */}
      <FaTimes 
        onClick={() => setShowEditModalimg(false)}
        style={{
          position: "absolute",
          top: "10px",
          right: "10px",
          cursor: "pointer",
          fontSize: "20px",
          color: "#555"
        }}
      />

      <h2>Upload Profile Picture</h2>
      <form onSubmit={handleUpdateProfile}>

        <div style={{ marginTop: "15px" }}>
          <label 
            htmlFor="profileUpload" 
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 15px",
              backgroundColor: "#f5f5f5",
              border: "2px dashed #ccc",
              borderRadius: "8px",
              cursor: "pointer",
              color: "#555",
              fontSize: "14px",
            }}
          >
            <FaCamera style={{ color: "#555", fontSize: "18px" }} />
            <span>Upload Profile Picture</span>
          </label>

          <input
            id="profileUpload"
            type="file"
            accept="image/*"
            onChange={(e) => setProfileImage(e.target.files[0])}
            style={{ display: "none" }}
          />
        </div>

        <div style={{ marginTop: "15px" }}>
          <button onClick={handleUpdateProfile} disabled={isUpdating}>
            {isUpdating ? "Uploading..." : "Upload"}
          </button>
        </div>
      </form>
    </div>
  </div>
)}



     <div
  style={{
    display: "flex",
    flexWrap: "wrap",
    gap: "15px",
    justifyContent: "center",
    marginTop: "20px",
     marginBottom: "20px",
  }}
>
 <div
  style={{
    flex: "1 1 150px", // grows, shrinks, with min width ~150px
    background: "#f8f8f8",
    padding: "15px",
    borderRadius: "10px",
    textAlign: "center",
    minWidth: "120px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
  }}
>
  {/* Show total points */}
  <h2 style={{ margin: "0" }}>{points}</h2>
  <p style={{ margin: "5px 0" }}>Total Points</p>

  {/* Withdrawn points */}
  <small style={{ color: "#888", display: "block", marginBottom: "10px" }}>
    Withdrawn Points: {withdrawPoints}
  </small>

  {/* Button to view history */}
  <button
    onClick={() => setShowPointsHistory(true)}
    style={{
      padding: "6px 12px",
      fontSize: "14px",
      border: "none",
      borderRadius: "6px",
      background: "black",
      color: "#fff",
      cursor: "pointer",
    }}
  >
    View History
  </button>
</div>


{/* ✅ Points History Modal */}
{showPointsHistory && (
  <div
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      background: "rgba(0,0,0,0.6)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000,
      backdropFilter: "blur(3px)",
    }}
  >
    <div
      style={{
        background: "#fff",
        borderRadius: "16px",
        padding: "25px 20px",
        width: "90%",
        maxWidth: "700px",
        maxHeight: "80vh",
        overflowY: "auto",
        position: "relative",
        boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
      }}
    >
      {/* ❌ Close Button */}
      <button
        onClick={() => setShowPointsHistory(false)}
        style={{
          position: "absolute",
          top: "15px",
          right: "15px",
          background: "#f1f1f1",
          border: "none",
          fontSize: "18px",
          cursor: "pointer",
          color: "#444",
          borderRadius: "50%",
          width: "32px",
          height: "32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        ✖
      </button>

      {/* 🏆 Title */}
      <h3
        style={{
          marginBottom: "20px",
          fontSize: "20px",
          fontWeight: "600",
          color: "#222",
          borderBottom: "2px solid #eee",
          paddingBottom: "10px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        📊 Points History
      </h3>

      {/* 🔁 Table View */}
      {pointsHistory.length > 0 ? (
        <div>
          <table className="points-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Points</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {[...pointsHistory]
                .sort((a, b) => new Date(b.time) - new Date(a.time)) // latest first
                .map((entry, index) => (
                  <tr key={index}>
                    <td>{new Date(entry.time).toLocaleString()}</td>
                    <td>{entry.type === "withdraw" ? "Withdraw" : "Add"}</td>
                    <td
                      style={{
                        color:
                          entry.type === "withdraw" ? "#e63946" : "#2a9d8f",
                        fontWeight: "600",
                      }}
                    >
                      {entry.type === "withdraw" ? "-" : "+"}
                      {entry.points}
                    </td>
                    <td>{entry.reason || "N/A"}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p style={{ color: "#888", textAlign: "center" }}>
          No history available
        </p>
      )}

      {/* 🎨 CSS */}
      <style>
        {`
          .points-table {
            width: 100%;
            border-collapse: collapse;
            border-radius: 10px;
            overflow: hidden;
          }
          .points-table th {
            background: #f5f5f5;
            font-weight: 600;
            color: #333;
          }
          .points-table th, .points-table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #eee;
            font-size: 14px;
          }
          .points-table tr:hover {
            background-color: #fafafa;
          }
          @media (max-width: 600px) {
            .points-table {
              font-size: 13px;
            }
            .points-table th, .points-table td {
              padding: 10px 8px;
            }
          }
        `}
      </style>
    </div>
  </div>
)}
  <div
    style={{
      flex: "1 1 150px",
      background: "#f8f8f8",
      padding: "15px",
      borderRadius: "10px",
      textAlign: "center",
      minWidth: "120px",
      boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
    }}
  >
    <h2>🍬 {candies}</h2>
    <p>Candies (100 Points)</p>
  </div>

  <div
    style={{
      flex: "1 1 150px",
      background: "#f8f8f8",
      padding: "15px",
      borderRadius: "10px",
      textAlign: "center",
      minWidth: "120px",
      boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
    }}
  >
    <h2>💰 {tokens}</h2>
    <p>CampusFin Tokens (10 Candies)</p>
  </div>
</div>


    {rewardData && (
  <div
    style={{
      ...boxStyle,
      position: "relative",
      padding: "15px",
      boxSizing: "border-box",
    }}
  >
    {/* Referral Section */}
    {user.referral_code && (
      <div
        style={{
          marginTop: "20px",
          
          padding: "10px",
          border: "1px solid #ccc",
          borderRadius: "10px",
        }}
      >
        <h3 style={{ marginBottom: "10px" }}>Your Referral Link</h3>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            alignItems: "center",
            marginBottom: "15px",
          }}
        >
          <input
            type="text"
            readOnly
            value={`https://campusfin.com/mcq/pakistan/register?ref=${user.referral_code}`}
            style={{
              flex: "1 1 200px",
              padding: "10px",
              fontSize: "14px",
              minWidth: "150px",
              boxSizing: "border-box",
            }}
          />
          <button
            onClick={() => {
              navigator.clipboard.writeText(
                `https://campusfin.com/mcq/pakistan/register?ref=${user.referral_code}`
              );
              setPopupMessage("✅ Referral link copied!");
              setTimeout(() => setPopupMessage(""), 3000);
            }}
            style={{
              padding: "10px 15px",
              fontSize: "14px",
              cursor: "pointer",
              borderRadius: "5px",
              backgroundColor: "black",
              color: "#fff",
              border: "none",
            }}
          >
            Copy
          </button>
        </div>

        {/* QR Code */}
      <div style={{ marginTop: "15px", textAlign: "center" }} ref={qrRef}>
 <QRCodeCanvas
  value={`https://campusfin.com/mcq/pakistan/register?ref=${user.referral_code}`}
  size={150}
  bgColor="#ffffff"
  fgColor="#000000"
  level="H"
  includeMargin={true}
  imageSettings={{
    src: profileImage || <FaUserCircle size={50} color="#555" />,
    height: 40,
    width: 40,
    excavate: true,
    crossOrigin: "anonymous",  // ✅ Fix CORS issue
  }}
/>

  <p style={{ fontSize: "12px", marginTop: "5px" }}>Scan to Register</p>

  {/* ✅ Download Button */}
  <button
    onClick={downloadQR}
    style={{
      marginTop: "10px",
      padding: "8px 12px",
      fontSize: "14px",
      cursor: "pointer",
      borderRadius: "5px",
      backgroundColor: "black",
      color: "#fff",
      border: "none",
    }}
  >
    ⬇️ Download QR as PNG
  </button>
</div>

      </div>
    )}

  <h2 style={{ textAlign: "center", marginTop: "20px" }}>Daily Rewards</h2>
    
    <div
  style={{
    position: "relative", // ✅ important for countdown positioning
    marginTop: "20px",
  }}
>
  <p style={{ textAlign: "center", marginBottom: "15px" }}>
      Streak: {rewardData.streak} days
    </p>

  {/* Top-Right Countdown */}
  {countdown && (
  <div
    style={{
      position: "absolute",
      top: window.innerWidth <= 768 ? "25px" : "0", // 👈 25px only on mobile
      right: "0",
      background: "#000",
      color: "#fff",
      padding: "6px 12px",
      borderRadius: "20px",
      fontSize: "13px",
      fontWeight: "bold",
      boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
    }}
  >
    ⏳ {countdown}
  </div>
)}


  {/* Rewards Grid */}
  <div
    style={{
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: "15px",
      marginTop: "40px",
    }}
  >
  {dailyRewards.map((r, i) => {
  const dayNumber = i + 1;

  // ✅ Normalize streak to 1–7 range
  const currentStreak = ((rewardData.streak - 1 + 7) % 7) + 1;

  // ✅ If streak == 7 → next available reward = Day 1
  const nextDay =
    currentStreak === 7 ? 1 : currentStreak + 1;

  const isClaimed = currentStreak >= dayNumber && currentStreak !== 7;
  const isTodayReward = nextDay === dayNumber && isRewardAvailable;

  return (
    <div
      key={i}
      onClick={() => (isTodayReward ? claimReward() : null)}
      style={{
        padding: "15px 10px",
        border: "2px solid #000",
        borderRadius: "12px",
        minWidth: "90px",
        maxWidth: "110px",
        flex: "1 1 90px",
        textAlign: "center",
        background: isClaimed
          ? "#333"
          : isTodayReward
          ? "#000"
          : "#f9f9f9",
        color: isClaimed || isTodayReward ? "#fff" : "#000",
        fontWeight: isTodayReward ? "bold" : "normal",
        cursor: isTodayReward ? "pointer" : "default",
        opacity: isClaimed || isTodayReward ? 1 : 0.6,
        boxShadow: isTodayReward
          ? "0 4px 10px rgba(0,0,0,0.3)"
          : "0 2px 6px rgba(0,0,0,0.1)",
        transition: "0.3s ease",
      }}
    >
      <div style={{ fontSize: "14px", marginBottom: "5px" }}>
        Day {dayNumber}
      </div>
      <div style={{ fontSize: "16px", fontWeight: "600" }}>+{r}</div>

      {isClaimed && (
        <div style={{ fontSize: "11px", marginTop: "5px" }}>✔ Claimed</div>
      )}
      {isTodayReward && nextRewardTime && (
        <div style={{ fontSize: "11px", marginTop: "5px" }}>
          {new Date(nextRewardTime).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
})}

  </div>
</div>

  </div>
)}


   
    <div style={boxStyle}>
      <h2
        style={{
          textAlign: "center",
          marginBottom: "20px",
          fontSize: "24px",
          fontWeight: "bold",
        }}
      >
        🎉 Follow Us & Earn Points
      </h2>

      {/* ✅ 3 Tabs */}
 {/* ✅ Tabs Section */}
<div
  style={{
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "8px",
    marginBottom: "25px",
    flexWrap: "nowrap",
 
    padding: "5px 10px",
  }}
>
  {["tasks", "completed", "redeem"].map((tab) => (
    <button
      key={tab}
      onClick={() => setSelectedTab(tab)}
      style={{
        flex: "0 0 auto",
        background: selectedTab === tab ? "#000" : "#f0f0f0",
        color: selectedTab === tab ? "#fff" : "#333",
        border: "none",
        padding: "8px 14px",
        borderRadius: "20px",
        cursor: "pointer",
        fontWeight: "600",
        textTransform: "capitalize",
        fontSize: "13px",
        transition: "all 0.2s ease",
        boxShadow:
          selectedTab === tab
            ? "0 3px 6px rgba(0,0,0,0.2)"
            : "0 2px 4px rgba(0,0,0,0.05)",
      }}
    >
      {tab}
    </button>
  ))}
</div>

      {/* ✅ Tab Content */}
     {/* ✅ Tab Content */}
{selectedTab === "tasks" && (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      gap: "20px",
      maxWidth: "700px",
      margin: "0 auto",
      padding: "0 15px",
    }}
  >
    {unclaimedLinks.length > 0 ? (
      [...unclaimedLinks]
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .map((link) => {
          const remaining = link.max_clicks - (link.current_clicks || 0);
          let screenshots = [];
          if (link.screenshots) {
            try {
              screenshots = JSON.parse(link.screenshots);
            } catch (err) {
              console.error("Invalid screenshots JSON:", err);
            }
          }

          return (
            <div
              key={link.id}
              style={{
                position: "relative",
                background: "#fff",
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                borderRadius: "12px",
                padding: "20px",
                transition: "all 0.3s ease",
                marginBottom: "15px",
              }}
            >
              {/* ✅ Remaining */}
              <div
                style={{
                  position: "absolute",
                  top: "10px",
                  right: "10px",
                  background: remaining > 3 ? "#e8f5e9" : "#fce8e6",
                  color: remaining > 3 ? "#2e7d32" : "#d93025",
                  padding: "4px 10px",
                  borderRadius: "15px",
                  fontSize: "13px",
                  fontWeight: "bold",
                }}
              >
                {remaining} left
              </div>

              {/* ✅ Logo + Platform */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                {link.logo ? (
                  <img
                    src={`https://campusfin.com/storage/${link.logo}`}
                    alt="logo"
                    width="45"
                    height="45"
                    style={{
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "2px solid #eee",
                    }}
                  />
                ) : (
                  <i
                    className={`bi bi-${link.platform}`}
                    style={{ fontSize: "32px", color: "#333" }}
                  ></i>
                )}
                <strong
                  style={{ fontSize: "18px", textTransform: "capitalize" }}
                >
                  {link.platform}
                </strong>
              </div>

              {link.heading && (
                <h4 style={{ margin: "10px 0 5px", fontSize: "16px" }}>
                  {link.heading}
                </h4>
              )}
              {link.description && (
                <p
                  style={{
                    margin: "0 0 10px",
                    fontSize: "14px",
                    color: "#666",
                    lineHeight: "1.5",
                    whiteSpace: "pre-line",
                  }}
                >
                  {link.description}
                </p>
              )}

              {/* ✅ Link */}
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.preventDefault();
                  handleSocialClick(link.url, link.id, link.points);
                }}
                style={{
                  display: "block",
                  marginBottom: "10px",
                  color: "#007bff",
                  fontSize: "14px",
                  fontWeight: "bold",
                  overflowWrap: "break-word",
                }}
              >
                {link.url} — Earn +{link.points} pts
              </a>

              <div style={{ textAlign: "right" }}>
                <span
                  style={{
                    display: "inline-block",
                    background: "#e6f9ed",
                    color: "#28a745",
                    padding: "5px 12px",
                    borderRadius: "20px",
                    fontWeight: "bold",
                    fontSize: "14px",
                  }}
                >
                  +{link.points} pts
                </span>
              </div>
                 {/* ✅ Screenshots */}
              {screenshots.length > 0 && (
                <div style={{ marginTop: "15px" }}>
                  <h5
                    style={{
                      fontSize: "15px",
                      fontWeight: "600",
                      marginBottom: "10px",
                    }}
                  >
              📸 Screenshots
            </h5>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {screenshots.map((img, i) => (
                <img
                  key={i}
                  src={
                    img.startsWith("http")
                      ? img
                      : `https://campusfin.com/storage/${img}`
                  }
                  alt={`Screenshot ${i + 1}`}
                  style={{
                    width: "100px",
                    height: "auto",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                    cursor: "pointer",
                  }}
                  onClick={() => setSelectedScreenshot(
                    img.startsWith("http")
                      ? img
                      : `https://campusfin.com/storage/${img}`
                  )}
                />
              ))}
            </div>
          </div>
        )}
            </div>
          );
        })
    ) : (
      <p style={{ textAlign: "center", color: "#777" }}>
        🎉 All tasks completed!
      </p>
    )}
  </div>
)}


{/* ✅ Completed Tab Content */}
{selectedTab === "completed" && (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      gap: "20px",
      maxWidth: "700px",
      margin: "0 auto",
      padding: "0 15px",
    }}
  >
    {[...claimedLinks]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map((link) => {
        const remaining = link.max_clicks - (link.current_clicks || 0);
        let screenshots = [];
        if (link.screenshots) {
          try {
            screenshots = JSON.parse(link.screenshots);
          } catch (err) {
            console.error("Invalid screenshots JSON:", err);
          }
        }

        const handleClaim = (id) => {
          // Your reward logic here (e.g., API call)
          console.log("Reward claimed for link ID:", id);
          alert("Reward claimed for link ID: " + id);
        };

        return (
          <div
            key={link.id}
            style={{
              position: "relative",
              background: "#fff",
              boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
              borderRadius: "12px",
              padding: "20px",
              transition: "all 0.3s ease",
              marginBottom: "15px",
            }}
          >
            {/* ✅ Completed Badge */}
            <div
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                background: "#e8f5e9",
                color: "#2e7d32",
                padding: "4px 10px",
                borderRadius: "15px",
                fontSize: "13px",
                fontWeight: "bold",
              }}
            >
              ✅ Completed
            </div>

            {/* ✅ Logo + Platform */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              {link.logo ? (
                <img
                  src={`https://campusfin.com/storage/${link.logo}`}
                  alt="logo"
                  width="45"
                  height="45"
                  style={{
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "2px solid #eee",
                  }}
                />
              ) : (
                <i
                  className={`bi bi-${link.platform}`}
                  style={{ fontSize: "32px", color: "#333" }}
                ></i>
              )}
              <strong style={{ fontSize: "18px", textTransform: "capitalize" }}>
                {link.platform}
              </strong>
            </div>

            {/* ✅ Heading & Description */}
            {link.heading && (
              <h4 style={{ margin: "10px 0 5px", fontSize: "16px" }}>
                {link.heading}
              </h4>
            )}
            {link.description && (
              <p
                style={{
                  margin: "0 0 10px",
                  fontSize: "14px",
                  color: "#666",
                  lineHeight: "1.5",
                  whiteSpace: "pre-line",
                }}
              >
                {link.description}
              </p>
            )}

           {/* ✅ Link URL (not clickable) */}
<span
  style={{
    display: "block",
    marginBottom: "10px",
    color: "#007bff",
    fontSize: "14px",
    fontWeight: "bold",
    overflowWrap: "break-word",
    cursor: "default", // shows normal cursor instead of pointer
  }}
>
  {link.url}
</span>


            {/* ✅ Points with clickable reward */}
            <div style={{ textAlign: "right" }}>
              <button
                onClick={() => handleClaim(link.id)}
                style={{
                  display: "inline-block",
                  background: "#e6f9ed",
                  color: "#28a745",
                  padding: "5px 12px",
                  borderRadius: "20px",
                  fontWeight: "bold",
                  fontSize: "14px",
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "#d4f4dd")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "#e6f9ed")
                }
              >
                +{link.points} pts
              </button>
            </div>
               <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {screenshots.map((img, i) => (
                <img
                  key={i}
                  src={
                    img.startsWith("http")
                      ? img
                      : `https://campusfin.com/storage/${img}`
                  }
                  alt={`Screenshot ${i + 1}`}
                  style={{
                    width: "100px",
                    height: "auto",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                    cursor: "pointer",
                  }}
                  onClick={() => setSelectedScreenshot(
                    img.startsWith("http")
                      ? img
                      : `https://campusfin.com/storage/${img}`
                  )}
                />
              ))}
            </div>
            
            
          </div>
          
        );
      })}
      
  </div>
)}



{/* ✅ Redeem Section */}
{selectedTab === "redeem" && (
  <div
    style={{
      background: "#f8fafc",
      padding: "30px",
      borderRadius: "12px",
      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
      maxWidth: "1200px",
      margin: "20px auto",
    }}
  >
    <h3
      style={{
        textAlign: "left", // ✅ Heading top-left
        color: "#222",
        fontWeight: "700",
        marginBottom: "25px",
        fontSize: "22px",
      }}
    >
      🎁 Redeem Your Points
    </h3>

    {products.length > 0 ? (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          gap: "20px",
        }}
      >
        {products.map((product) => {
          let galleryImages = [];
          try {
            galleryImages = product.gallery_images
              ? JSON.parse(product.gallery_images)
              : [];
          } catch (e) {
            galleryImages = [];
          }

          const remainingStock = product.stock ?? 0;
          const isOutOfStock = remainingStock === 0;

          return (
            <div
              key={product.id}
              style={{
                position: "relative",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                padding: "15px",
                background: "#fff",
                transition: "transform 0.25s ease, box-shadow 0.25s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-5px)";
                e.currentTarget.style.boxShadow =
                  "0 8px 16px rgba(0,0,0,0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              {/* ✅ POINTS TOP LEFT */}
              <div
                style={{
                  position: "absolute",
                  top: "10px",
                  left: "10px",
                  background: "#fff7cc",
                  padding: "3px 10px",
                  borderRadius: "8px",
                  fontWeight: "700",
                  fontSize: "13px",
                  border: "1px solid #facc15",
                }}
              >
                🎯 {Number(product.points).toLocaleString()}
              </div>

              {/* ✅ Stock Status (Top Right Corner) */}
              <div
                style={{
                  position: "absolute",
                  top: "10px",
                  right: "10px",
                  background: isOutOfStock ? "#fee2e2" : "#dcfce7",
                  color: isOutOfStock ? "#991b1b" : "#166534",
                  padding: "3px 8px",
                  borderRadius: "10px",
                  fontSize: "12px",
                  fontWeight: "600",
                }}
              >
                {isOutOfStock ? "Out of Stock" : remainingStock}
              </div>

              {/* ✅ Main Image (opens in same tab) */}
              <div style={{ marginBottom: "12px", cursor: "pointer" }}>
                <img
                  src={`https://campusfin.com/storage/${product.main_image}`}
                  alt={product.title}
                  style={{
                    width: "100%",
                    height: "160px",
                    objectFit: "cover",
                    borderRadius: "10px",
                    filter: isOutOfStock ? "grayscale(100%)" : "none",
                  }}
                  onClick={() =>
                    (window.location.href = `https://campusfin.com/storage/${product.main_image}`)
                  }
                />

                {/* Out of Stock Overlay */}
                {isOutOfStock && (
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      background: "rgba(0,0,0,0.6)",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontSize: "18px",
                      fontWeight: "700",
                    }}
                  >
                    Out of Stock
                  </div>
                )}
              </div>

              {/* ✅ Gallery Images — open in SAME TAB */}
              {galleryImages.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    overflowX: "auto",
                    gap: "6px",
                    paddingBottom: "8px",
                    marginBottom: "10px",
                  }}
                >
                  {galleryImages.map((img, i) => (
                    <img
                      key={i}
                      src={`https://campusfin.com/storage/${img}`}
                      alt="Gallery"
                      style={{
                        width: "45px",
                        height: "45px",
                        objectFit: "cover",
                        borderRadius: "8px",
                        border: "1px solid #ddd",
                        cursor: "pointer",
                      }}
                      onClick={() =>
                        (window.location.href = `https://campusfin.com/storage/${img}`)
                      }
                    />
                  ))}
                </div>
              )}

              {/* TITLE */}
              <h4
                style={{
                  fontSize: "16px",
                  fontWeight: "600",
                  color: "#111",
                  marginBottom: "6px",
                  textAlign: "left",
                }}
              >
                {product.title}
              </h4>

              {/* DESCRIPTION (Proper Formatting) */}
              <p
                style={{
                  fontSize: "13px",
                  color: "#555",
                  minHeight: "40px",
                  marginBottom: "8px",
                  whiteSpace: "pre-line", // ✅ Proper formatting
                  textAlign: "left",
                }}
              >
                {product.description || "No description available."}
              </p>

              {/* PRICE (Remove .00) */}
              <p
                style={{
                  fontWeight: "600",
                  color: "black",
                  marginBottom: "12px",
                  textAlign: "left",
                }}
              >
                Rs. {parseInt(product.price)}
              </p>
            </div>
          );
        })}
      </div>
    ) : (
      <p
        style={{
          textAlign: "center",
          color: "#555",
          background: "#fff",
          padding: "20px",
          borderRadius: "10px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
          marginTop: "20px",
        }}
      >
        No products available for redemption yet.
      </p>
    )}
  </div>
)}





  

      {/* ✅ Screenshot Popup */}
      {selectedScreenshot && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.8)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
          onClick={() => setSelectedScreenshot(null)}
        >
          <div
            style={{ position: "relative" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedScreenshot(null)}
              style={{
                position: "absolute",
                top: "-35px",
                right: "-35px",
                background: "rgba(255,255,255,0.9)",
                border: "none",
                borderRadius: "50%",
                width: "35px",
                height: "35px",
                cursor: "pointer",
                fontSize: "20px",
                fontWeight: "bold",
                color: "#333",
                lineHeight: "35px",
                textAlign: "center",
                boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
              }}
            >
              ✕
            </button>
            <img
              src={selectedScreenshot}
              alt="Screenshot Preview"
              style={{
                maxWidth: "90vw",
                maxHeight: "90vh",
                borderRadius: "10px",
                boxShadow: "0 0 20px rgba(0,0,0,0.3)",
              }}
            />
          </div>
        </div>
      )}

      <p
        style={{
          textAlign: "center",
          marginTop: "15px",
          color: "#444",
          fontSize: "14px",
        }}
      >
        Click any link & get reward points 🎁
      </p>
    </div>
            </div>
          );
}

/* ---------- Styles ---------- */
const boxStyle = {
  border: "2px solid #000",
  borderRadius: "12px",
  padding: "20px",
  maxWidth: "600px",
  margin: "0 auto 30px auto",
};
const inputStyle = {
  display: "block",
  width: "100%",
  marginBottom: "10px",
  padding: "10px",
  borderRadius: "6px",
  border: "1px solid #aaa",
};
const btnStyle = {
  padding: "5px 5px",
  border: "none",
  borderRadius: "6px",
  background: "#000",
  color: "#fff",
  cursor: "pointer",
};
const popupStyle = {
  position: "fixed",
  top: "20px",
  left: "50%",
  transform: "translateX(-50%)",
  background: "#fff",
  padding: "15px 30px",
  border: "2px solid #000",
  borderRadius: "10px",
  zIndex: 1000,
  textAlign: "center",
  boxShadow: "0px 4px 10px rgba(0,0,0,0.2)",
};
const closeBtnStyle = {
  marginTop: "10px",
  padding: "5px 15px",
  background: "red",
  color: "#fff",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
};
const modalOverlay = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: "rgba(0,0,0,0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
};
const modalContent = {
  background: "#fff",
  padding: "30px",
  borderRadius: "12px",
  maxWidth: "400px",
  width: "100%",
};
const statsGridStyle = {
  display: "flex",
  justifyContent: "center",
  gap: "20px",
  marginBottom: "30px",
  flexWrap: "wrap",
};
const statBoxStyle = {
  border: "2px solid #000",
  borderRadius: "10px",
  padding: "20px",
  minWidth: "150px",
  textAlign: "center",
};

const thStyle = {
  border: "1px solid #ccc",
  padding: "8px",
  textAlign: "left",
};

const tdStyle = {
  border: "1px solid #ccc",
  padding: "8px",
};



  const iconStyle = {
    position: "absolute",
    right: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    cursor: "pointer",
  };


export default UserPage;













