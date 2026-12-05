import { useSelector } from "react-redux";

const AdminHeader = ({ title }) => {

    const { admin } = useSelector(
        (state) => state.adminAuth
    );

    return (
        <header className="admin-header">

            <div>
                <h2>{title}</h2>
                <p>Welcome to MY STORE Admin Panel</p>
            </div>

            <div className="admin-header-profile">

                <div className="admin-avatar">
                    {admin?.email?.charAt(0).toUpperCase()}
                </div>

                <div>
                    <h4>Administrator</h4>
                    <p>{admin?.email}</p>
                </div>

            </div>

        </header>
    );
};

export default AdminHeader;