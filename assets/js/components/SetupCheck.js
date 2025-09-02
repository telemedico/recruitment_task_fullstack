// ./assets/js/components/Users.js

import React, {Component} from 'react';
import axios from 'axios';
import { Link, Switch, Route, Redirect } from 'react-router-dom';

class SetupCheck extends Component {
    constructor() {
        super();
        this.state = { setupCheck: {}, loading: true};
    }

    getBaseUrl() {
        // return 'http://telemedi-zadanie.localhost';
        return 'http://127.0.0.1:8000/setup-check';

    }

    componentDidMount() {
        this.checkApiSetup();
    }

    // checkApiSetup() {
    //     //const baseUrl = this.getBaseUrl();
    //     const baseUrl = 'http://telemedi-zadanie.localhost';
    //     axios.get(baseUrl + `/api/setup-check?testParam=1`).then(response => {
    //         let responseIsOK = response.data && response.data.testParam === 1
    //         this.setState({ setupCheck: responseIsOK, loading: false})
    //     }).catch(function (error) {
    //         console.error(error);
    //         this.setState({ setupCheck: false, loading: false});
    //     });
    // }

    checkApiSetup() {
        const baseUrl = this.getBaseUrl();
        axios.get(baseUrl + `/api/setup-check?testParam=1`)
            .then(response => {
                let responseIsOK = response.data && response.data.testParam === 1;
                this.setState({ setupCheck: responseIsOK, loading: false });
            })
            .catch((error) => { // <-- funkcja strzałkowa, żeby this działało
                console.error(error);
                this.setState({ setupCheck: false, loading: false });
            });
    }

    // render() {
    //     const loading = this.state.loading;
    //     return(
    //         <div>
    //             <section className="row-section">
    //                 <div className="container">
    //                     <div className="row mt-5">
    //                         <div className="col-md-8 offset-md-2">
    //                             <h2 className="text-center"><span>This is a tescik zmienia sie?</span> @ Telemedi</h2>

    //                             {loading ? (
    //                                 <div className={'text-center'}>
    //                                     <span className="fa fa-spin fa-spinner fa-4x"></span>
    //                                 </div>
    //                             ) : (
    //                                 <div className={'text-center'}>
    //                                     { this.state.setupCheck === true ? (
    //                                         <h3 className={'text-success text-bold'}><strong>React app works!</strong></h3>
    //                                     ) : (
    //                                         <h3 className={'text-error text-bold'}><strong>React app doesn't work :(</strong></h3>
    //                                     )}
    //                                 </div>
    //                             )}
    //                         </div>
    //                     </div>
    //                 </div>
    //             </section>
    //         </div>
    //     )
    // }

     render() {
        const { loading, setupCheck } = this.state;

        return (
            <div className="container mt-5 text-center">
                <h2>This is a test @ Telemedi</h2>

                {loading ? (
                    <div>
                        <span className="fa fa-spin fa-spinner fa-4x"></span>
                    </div>
                ) : (
                    <div>
                        {setupCheck === true ? (
                            <h3 className="text-success"><strong>React app works!</strong></h3>
                        ) : (
                            <h3 className="text-danger"><strong>React app doesn't work :(</strong></h3>
                        )}
                    </div>
                )}
            </div>
        );
    }
}
export default SetupCheck;
