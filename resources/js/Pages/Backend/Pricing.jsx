import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout"
import { Head } from "@inertiajs/react"
import PricingCard from "@/Pages/Backend/Components/PricingCard.jsx"
import CreatePackage from "@/Pages/Backend/Components/CreatePackage.jsx"
import { useEffect, useState } from "react"

export default function Pricing({ auth }) {
    const [packages, setPackages] = useState([])
    const [showCreateModal, setShowCreateModal] = useState(false)

    useEffect(() => {
        axios(route("admin.pricing.packages")).then((response) => {
            setPackages(response.data)
        })
    }, [])

    const onPackageCreated = (newPackage) => {
        setPackages([...packages, newPackage])
    }

    const onPackageDeleted = (packageId) => {
        setPackages(packages.filter((p) => p.id !== packageId))
    }

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">Pricing</h2>
            }
            subMenu={
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition duration-150 ease-in-out"
                >
                    Create Package
                </button>
            }
        >
            <Head title="Pricing" />

            <div className="py-12">
                <div className="container mx-auto grid grid-cols-3 gap-1">
                    {packages.map((pack, index) => {
                        return <PricingCard pack={pack} key={index} onDeleted={onPackageDeleted} />
                    })}
                </div>
            </div>

            <CreatePackage
                show={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onCreated={onPackageCreated}
            />
        </AuthenticatedLayout>
    )
}
