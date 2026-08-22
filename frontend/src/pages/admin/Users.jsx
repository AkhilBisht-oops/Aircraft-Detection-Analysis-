import React, {
    useEffect,
    useState
} from "react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import API from "../../services/api";


function Users() {

    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    useEffect(() => {

        fetchUsers();

    }, []);


    const fetchUsers = async () => {

        try {

            const response = await API.get(
                "/api/admin/users"
            );

            setUsers(
                response.data.users || []
            );

        } catch (error) {

            console.error(
                "Users error:",
                error
            );

            setError(
                error.response?.data?.detail ||
                "Unable to load users."
            );

        } finally {

            setLoading(false);

        }
    };


    return (
        <div className="app-layout">

            <Sidebar admin />

            <div className="main-content">

                <Navbar />

                <main className="page">

                    <h1>
                        Users
                    </h1>

                    <p className="page-description">
                        Manage registered users.
                    </p>


                    {error && (
                        <div className="history-error">
                            {error}
                        </div>
                    )}


                    <div className="table-card">

                        {loading ? (

                            <p>
                                Loading users...
                            </p>

                        ) : users.length === 0 ? (

                            <p>
                                No users found.
                            </p>

                        ) : (

                            <table>

                                <thead>

                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Created</th>
                                    </tr>

                                </thead>


                                <tbody>

                                    {users.map(
                                        (user) => (

                                        <tr
                                            key={user.id}
                                        >

                                            <td>
                                                {user.id}
                                            </td>

                                            <td>
                                                {user.name}
                                            </td>

                                            <td>
                                                {user.email}
                                            </td>

                                            <td>

                                                <span
                                                    className={
                                                        user.role ===
                                                        "admin"
                                                            ? "role-admin"
                                                            : "role-user"
                                                    }
                                                >
                                                    {user.role}
                                                </span>

                                            </td>

                                            <td>
                                                {user.created_at
                                                    ? new Date(
                                                        user.created_at
                                                    ).toLocaleDateString()
                                                    : "-"}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        )}

                    </div>

                </main>

            </div>

        </div>
    );
}

export default Users;