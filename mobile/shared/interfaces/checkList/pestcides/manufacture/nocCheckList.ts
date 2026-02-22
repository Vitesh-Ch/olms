
const nocCheckList = [
    {
        title: 'Noc',
        description: 'Make sure with all documents before applying licence',
        nocCheckList: [
            {
                id:'1',
                text: 'Copy of Manufacturing License of a person who are applied',
                key: 'Manufacturing'
            },
            {
                id:'2',
                text: 'Copy of Manufacturing License of a person who are providing premises',
                key: 'premises'
            },
            {
                id:'3',
                text: 'Leave and cense agreement between two firms',
                key: 'cense'
            },
            {
               id:'4',
                text: 'Notarized Registration CIBR Certificates of the products',
                key: 'notarized'
            },
        ]
    }
] as const

export default nocCheckList;