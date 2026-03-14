//#region Imports

import AppBar from '@mui/material/AppBar';
import Drawer from '@mui/material/Drawer';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MenuIcon from '@mui/icons-material/Menu';
import MoreVertIcon from '@mui/icons-material/MoreVert';

//#endregion

const title = "תנועות כספיות";
const minDrawerWidth = '240px';
const iconTextGap = 1;

/// Drawer component for website navigation, used in TopNavBar for mobile view and as a standalone component for desktop view
/// @param {Object} props - Component props
/// @param {Array} props.navItems - Array of navigation items, each containing a label and an icon
/// @param {boolean} props.drawerOpen - Boolean indicating whether the drawer is open
/// @param {function} props.handleDrawerClose - Function to close the drawer
function BurgerDrawer({ navItems, drawerOpen, handleDrawerClose, onNavigate }) {
    return (
        <Drawer anchor="right" open={drawerOpen} onClose={handleDrawerClose}>
            <Box sx={{ width: minDrawerWidth }} role="presentation" onClick={handleDrawerClose} dir="rtl">
                <List>
                    {navItems.map(item => (
                        <ListItem button="true" key={item.label} sx={{ display: 'flex', flexDirection: 'row', cursor: 'pointer' }}>
                            <ListItemButton onClick={() => onNavigate(item.view)} >
                                <ListItemIcon sx={{ minWidth: 0, ml: iconTextGap }}>{item.icon}</ListItemIcon>
                                <ListItemText primary={item.label} sx={{ textAlign: 'right' }} />
                            </ListItemButton>
                        </ListItem>
                    ))}
                </List>
            </Box>
        </Drawer>
    );
}

/// Top navigation bar component for the website
/// @param {Object} props - Component props
/// @param {Array} props.navItems - Array of navigation items, each containing a label and an icon
/// @param {function} props.handleDrawerOpen - Function to open the drawer
/// @param {function} props.handleMenuClick - Function to click the menu button
/// @param {Object} props.anchorEl - Anchor element for the menu
/// @param {function} props.handleMenuClose - Function to close the menu
function TopNavBar({ navItems, handleDrawerOpen, handleMenuClick, anchorEl, handleMenuClose, onNavigate }) {
    return (
        <AppBar position="static" color="primary" sx={{ direction: 'rtl' }}>
            <Toolbar>
                <IconButton edge="start" color="inherit" onClick={handleDrawerOpen} sx={{ ml: 2 }}>
                    <MenuIcon />
                </IconButton>
                <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
                    {title}
                </Typography>
                <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 2 }}>
                    {navItems.map(item => (
                        <Button
                            key={item.label}
                            color="inherit"
                            startIcon={item.icon}
                            sx={{ fontWeight: 500, flexDirection: 'row', '& .MuiButton-startIcon': { mr: 0, ml: 1 } }}
                            onClick={() => onNavigate(item.view)}
                        >
                            {item.label}
                        </Button>
                    ))}
                </Box>
                <IconButton color="inherit" onClick={handleMenuClick} sx={{ display: { xs: 'flex', md: 'none' } }}>
                    <MoreVertIcon />
                </IconButton>
                <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                    {navItems.map(item => (
                        <MenuItem key={item.label} onClick={() => { onNavigate(item.view); handleMenuClose(); }}>
                            <ListItemIcon sx={{ mr: 1 }}>{item.icon}</ListItemIcon>
                            <ListItemText >{item.label}</ListItemText>
                        </MenuItem>
                    ))}
                </Menu>
            </Toolbar>
        </AppBar>
    );
}

export { BurgerDrawer, TopNavBar };