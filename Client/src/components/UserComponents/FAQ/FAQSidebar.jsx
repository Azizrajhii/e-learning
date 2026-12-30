import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import GetProfilePicture from './../utils/GetProfilePicture.jsx';

const FAQSidebar = () => {
    const [trending, setTrending] = useState([]);
    const [contributors, setContributors] = useState([]);

    useEffect(() => {
        const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };

        axios.get('/api/articles/trending-questions', { headers })
            .then((res) => setTrending(res.data.slice(0, 4)))
            .catch((err) => console.error('Error fetching trending questions:', err));

        axios.get('/api/articles/top-contributors', { headers })
            .then((res) => setContributors(res.data.slice(0, 4)))
            .catch((err) => console.error('Error fetching top contributors:', err));
    }, []);

    return (
        <div className="faq-sidebar">
            <Link to="/SkillShareHub/saved">
                <button className='faq-sidebar-button'>
                    📌 Saved
                </button>
            </Link>
            <h2>🔥 Trending Questions</h2>
            <ul className='faq-sideBar-Trending'>
                {trending.map((article) => (
                    <li key={article._id}>
                        <Link to={`/SkillShareHub/Article/${article._id}`}>{article.title}</Link>
                    </li>
                ))}
            </ul>
            <h2>🏆 Top Contributors</h2>
            <ul className='faq-sideBar-Contributors'>
                {contributors.map((user) => (
                    <li key={user.userId}>
                        <GetProfilePicture data={user} className="" />
                        <span>{user.name} {user.lastName}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default FAQSidebar;
