import { 
    AppBar, Drawer, Toolbar, Typography, IconButton, List, 
    ListItem, ListItemButton, ListItemIcon, ListItemText, 
    Box, Button, Divider 
} from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';

const TITLE = "ניהול כספים";

export function BurgerDrawer({ navItems, currentView, drawerOpen, handleDrawerClose, onNavigate }) {
    return (
        <Drawer anchor="right"  open={drawerOpen} onClose={handleDrawerClose}>
            <Box sx={{ p: 2, textAlign: 'center', fontWeight: 800, color: 'primary.main' }}>
                <Typography variant="h6">{TITLE}</Typography>
            </Box>
            <Divider />
            <List sx={{ width: 280, pt: 0 }}>
                {navItems.map((item) => {
                    const isActive = currentView === item.view;

                    return ( <ListItem key={item.label} disablePadding>
                        <ListItemButton 
                            selected={isActive}
                            onClick={() => { onNavigate(item.view); handleDrawerClose(); }}
                            sx={{ color: isActive ? 'primary.main' : 'inherit',flexDirection: 'row-reverse', textAlign: 'right', py: 1.5 }}
                        >
                            <ListItemIcon sx={{ color: isActive ? 'primary.main' : 'inherit', ml: 1 }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText 
                                primary={item.label} 
                            />
                        </ListItemButton>
                    </ListItem>
                );
            })}
            </List>
        </Drawer>
    );
}

export function TopNavBar({ navItems, currentView, handleDrawerOpen, onNavigate }) {
    return (
        <AppBar position="sticky" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'primary.main' }}>
            <Toolbar sx={{ direction: 'rtl', justifyContent: 'space-between' }}>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton 
                        edge="start" 
                        color="inherit" 
                        onClick={handleDrawerOpen} 
                        sx={{ display: { md: 'none' } }} // מופיע רק בנייד
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: 0.5 }}>
                        {TITLE}
                    </Typography>
                </Box>

                <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
                    {navItems.map((item) => {
                        const isActive = currentView === item.view;

                        return (
                        <Button
                            key={item.label}
                            color="inherit"
                            onClick={() => onNavigate(item.view)}
                            startIcon={item.icon}
                            sx={{ 
                                fontWeight: isActive ? 800 : 500,
                                bgcolor: isActive ? 'rgba(255,255,255,0.15)' : 'transparent', 
                                px: 2,
                                fontWeight: 600,
                                borderRadius: 2,
                                '& .MuiButton-startIcon': { ml: 1, mr: 0 } 
                            }}
                        >
                            {item.label}
                        </Button>
                        );
                    }
                    )}
                </Box>

            </Toolbar>
        </AppBar>
    );
}
