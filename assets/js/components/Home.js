// ./assets/js/components/Home.js

import React, {Component} from 'react';
import {Route, Redirect, Switch, Link} from 'react-router-dom';
import SetupCheck from "./SetupCheck";
import CurrencyRates from './CurrencyRates';
import CurrencyHistory from './CurrencyHistory';

// class Home extends Component {

//     render() {
//         return (
//             <div>
//                 <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
//                     <Link className={"navbar-brand"} to={"#"}> Telemedi Zadanko!!! </Link>
//                     <div id="navbarText">
//                         <ul className="navbar-nav mr-auto">
//                             <li className="nav-item">
//                                 <Link className={"nav-link"} to={"/setup-check"}> React Setup Check </Link>
//                             </li>

//                         </ul>
//                     </div>
//                 </nav>
//                 <Switch>
//                     <Redirect exact from="/" to="/setup-check" />
//                     <Route path="/setup-check" component={SetupCheck} />
//                 </Switch>
//             </div>
//         )
//     }
// }

// ./assets/js/components/Home.js

class Home extends Component {
    render() {
        return (
            <div>
                <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
                    <Link className="navbar-brand" to="#">Telemedi Zadanko!!!</Link>
                    <div id="navbarText">
                        <ul className="navbar-nav mr-auto">
                            {/* <li className="nav-item">
                                <Link className="nav-link" to="/setup-check">React Setup Check</Link>
                            </li> */}
                            <li className="nav-item">
                                <Link className="nav-link" to="/currency-rates">Kursy walut</Link>
                            </li>
                            {/* <li className="nav-item">
                                <Link className="nav-link" to="/currency-history">Historia kursów</Link>
                            </li> */}
                        </ul>
                    </div>
                </nav>

                <Switch>
                    <Redirect exact from="/" to="/setup-check" />
                    {/* <Route path="/setup-check" component={SetupCheck} /> */}
                    <Route path="/currency-rates" component={CurrencyRates} />
                    {/* <Route path="/currency-history" component={CurrencyHistory} /> */}
                </Switch>
            </div>
        );
    }
}



export default Home;
