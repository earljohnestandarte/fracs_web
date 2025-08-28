import React from 'react'
import UsersTable from '../../components/Tables/UsersTable'
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';

function UserManagement() {
    const user = JSON.parse(localStorage.getItem('user'));

    return (
        <>
            <Breadcrumb pageName={"Users"} />
            <UsersTable />
        </>
    )
}

export default UserManagement