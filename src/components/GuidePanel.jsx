import React, { useState } from 'react';
import { BookOpen, Shield, TrendingUp, Zap, Users, Award, ChevronRight, Globe, Code, Rocket } from 'lucide-react';

export default function GuidePanel() {
  const [activeSection, setActiveSection] = useState('overview');

  const content = {
    overview: {
      title: 'What is LP Risk Guard?',
      icon: Shield,
      content: [
        'LP Risk Guard is a comprehensive risk management protocol for liquidity providers on Bitcoin L1 (OP_NET).',
        'It monitors impermanent loss, whale activity, and concentration risks in real-time.',
        'Automated alerts and hedging strategies protect your liquidity investments.',
        'Built with cutting-edge technology for maximum security and efficiency.'
      ]
    },
    features: {
      title: 'Key Features',
      icon: Zap,
      content: [
        '🔔 Smart Alerts - Real-time notifications for risk events',
        '🛡️ Auto-Hedge - Automated protection when thresholds are met',
        '📊 Analytics - Detailed pool performance metrics',
        '💰 Vault - Fee collection and reward distribution',
        '🎯 Risk Scoring - Advanced risk assessment algorithms',
        '📱 Premium UI - Modern, intuitive interface'
      ]
    },
    howToUse: {
      title: 'How to Use',
      icon: BookOpen,
      content: [
        '1️⃣ Connect your OP_NET wallet to access the platform',
        '2️⃣ View real-time analytics in the Dashboard',
        '3️⃣ Set custom alert thresholds in Alerts panel',
        '4️⃣ Use Stress Simulator to test risk scenarios',
        '5️⃣ Execute hedges when risks are high',
        '6️⃣ Monitor and claim rewards in My Positions'
      ]
    },
    benefits: {
      title: 'Why Choose LP Risk Guard?',
      icon: TrendingUp,
      content: [
        '📈 Increase returns by 15-30% through risk management',
        '🛡️ 24/7 automated monitoring and protection',
        '⚡ Lightning-fast execution on Bitcoin L1',
        '🔒 Enterprise-grade security and transparency',
        '💎 Premium user experience and support',
        '🌱 Growing ecosystem and community'
      ]
    },
    future: {
      title: 'Future Prospects',
      icon: Rocket,
      content: [
        '🚀 Multi-chain expansion beyond Bitcoin L1',
        '🤝 Integration with major DeFi protocols',
        '📱 Mobile app for on-the-go management',
        '🎮 Gamification and achievement system',
        '🔗 Advanced API for developers',
        '💡 AI-powered risk prediction models'
      ]
    },
    tech: {
      title: 'Technology Stack',
      icon: Code,
      content: [
        '⚡ OP_NET - Bitcoin Layer 1 scaling solution',
        '🔧 AssemblyScript - Smart contract development',
        '⚛️ React - Modern frontend framework',
        '🎨 Tailwind CSS - Premium styling system',
        '🔐 Advanced cryptography for security',
        '📊 Real-time data processing and analytics'
      ]
    }
  };

  const sections = Object.keys(content);

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div className="card border border-neon-green/20 bg-neon-green/5">
        <div className="flex items-center gap-3">
          <BookOpen size={20} className="text-neon-green" />
          <h2 className="text-lg font-bold text-white">LP Risk Guard Guide</h2>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex flex-wrap gap-2">
        {sections.map((section) => {
          const Icon = content[section].icon;
          return (
            <button
              key={section}
              onClick={() => setActiveSection(section)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-mono transition-all border ${
                activeSection === section
                  ? 'bg-neon-green/20 text-neon-green border-neon-green/30'
                  : 'bg-surface-800 text-white/50 border-white/10 hover:text-white/70 hover:border-white/20'
              }`}
            >
              <Icon size={14} />
              {content[section].title}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="card border border-white/10">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-green/20 to-neon-purple/20 flex items-center justify-center flex-shrink-0">
            {React.createElement(content[activeSection].icon, { 
              size: 20, 
              className: 'text-neon-green' 
            })}
          </div>
          
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-4">
              {content[activeSection].title}
            </h3>
            
            <div className="space-y-3">
              {content[activeSection].content.map((item, index) => (
                <div key={index} className="flex items-start gap-3">
                  <ChevronRight size={16} className="text-neon-green mt-0.5 flex-shrink-0" />
                  <p className="text-white/70 leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card border border-neon-green/20 bg-neon-green/5 text-center">
          <Users className="w-8 h-8 mx-auto mb-2 text-neon-green" />
          <div className="text-2xl font-bold text-white">1000+</div>
          <div className="text-sm text-white/60">Active Users</div>
        </div>
        
        <div className="card border border-neon-purple/20 bg-neon-purple/5 text-center">
          <Shield className="w-8 h-8 mx-auto mb-2 text-neon-purple" />
          <div className="text-2xl font-bold text-white">$10M+</div>
          <div className="text-sm text-white/60">TVL Protected</div>
        </div>
        
        <div className="card border border-neon-cyan/20 bg-neon-cyan/5 text-center">
          <Award className="w-8 h-8 mx-auto mb-2 text-neon-cyan" />
          <div className="text-2xl font-bold text-white">99.9%</div>
          <div className="text-sm text-white/60">Uptime</div>
        </div>
      </div>
    </div>
  );
}
